"use client";
// Gráfico de áreas de la producción mes a mes (Recharts).
// - "serie" es lo que se dibuja (petróleo o gas).
// - "extras" son datos que NO se dibujan pero aparecen en el tooltip (gas, pozos, etc.).
// - Botones para elegir el rango de tiempo.
import { useMemo, useState } from "react";
import {
  Area,
  ComposedChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { Segmented } from "@/components/ui/Segmented";
import { mesTexto, num } from "@/lib/formato";

export type PuntoSerie = { fecha: string } & Record<string, number | string>;

export type Medida = {
  clave: string; // nombre de la columna en los datos
  nombre: string;
  unidad: string;
  decimales?: number;
};

type Rango = "24 meses" | "Desde 2019" | "Todo";
const RANGOS: Rango[] = ["24 meses", "Desde 2019", "Todo"];

type Vista = "Mensual" | "Barras por año";
const VISTAS: Vista[] = ["Mensual", "Barras por año"];

type Props = {
  datos: PuntoSerie[];
  // Segunda serie para comparar (ej. el total de Vaca Muerta contra la empresa elegida): línea gris atrás
  comparar?: { clave: string; nombre: string };
  serie: Medida & { color: "oil" | "gas" | "empresa" };
  extras?: Medida[];
  referencia?: { valor: number; etiqueta: string }; // línea horizontal (ej. promedio 2019)
  alto?: number;
  rangoInicial?: Rango;
  conRangos?: boolean;
};

// Tooltip propio: muestra el valor principal grande y los datos extra abajo
function Detalle({ active, payload, serie, extras, comparar, anual }: TooltipContentProps<number, string> & { serie: Props["serie"]; extras: Medida[]; comparar?: Props["comparar"]; anual: boolean }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as PuntoSerie;
  return (
    <div className="min-w-52 border border-border bg-bg px-3 py-2.5 text-xs">
      <p className="rotulo mb-2">{anual ? `Promedio ${p.fecha}` : mesTexto(p.fecha)}</p>
      <p className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-fg">
          <span className="h-2 w-2" style={{ background: `var(--${serie.color})` }} />
          {serie.nombre}
        </span>
        <span className="tabular text-fg">
          {num(Number(p[serie.clave]), serie.decimales ?? 0)} <span className="font-normal text-muted">{serie.unidad}</span>
        </span>
      </p>
      {comparar && p[comparar.clave] !== undefined && (
        <p className="mt-1.5 flex items-center justify-between gap-4 text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 bg-neutral" />
            {comparar.nombre}
          </span>
          <span className="tabular text-fg">
            {num(Number(p[comparar.clave]), serie.decimales ?? 0)} <span className="text-muted">{serie.unidad}</span>
          </span>
        </p>
      )}
      {!anual && extras.length > 0 && (
        <div className="mt-1.5 space-y-1 border-t border-border pt-1.5">
          {extras.map((e) => (
            <p key={e.clave} className="flex justify-between gap-4 text-muted">
              <span>{e.nombre}</span>
              <span className="tabular text-fg">
                {p[e.clave] === undefined ? "—" : num(Number(p[e.clave]), e.decimales ?? 0)}{" "}
                <span className="text-muted">{e.unidad}</span>
              </span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductionChart({
  datos,
  comparar,
  serie,
  extras = [],
  referencia,
  alto = 320,
  rangoInicial = "Desde 2019",
  conRangos = true,
}: Props) {
  const [rango, setRango] = useState<Rango>(rangoInicial);
  const [vista, setVista] = useState<Vista>("Mensual");

  const visibles = useMemo(() => {
    if (rango === "24 meses") return datos.slice(-24);
    if (rango === "Desde 2019") return datos.filter((d) => d.fecha >= "2019-01");
    return datos;
  }, [datos, rango]);

  // Marcas del eje X: en rangos largos, un enero por año; en 24 meses, un mes de cada tres
  const marcas = useMemo(() => {
    if (rango === "24 meses") return visibles.filter((_, i) => i % 3 === 0).map((d) => d.fecha);
    const eneros = visibles.filter((d) => d.fecha.endsWith("-01")).map((d) => d.fecha);
    return eneros.length > 9 ? eneros.filter((_, i) => i % 2 === 0) : eneros;
  }, [visibles, rango]);

  // Vista "Barras por año": promedio de cada año (el último puede estar incompleto)
  const porAnio = useMemo(() => {
    const claves = [serie.clave, ...(comparar ? [comparar.clave] : [])];
    const grupos = new Map<string, { n: number; suma: Record<string, number> }>();
    for (const d of visibles) {
      const a = d.fecha.slice(0, 4);
      const g = grupos.get(a) ?? { n: 0, suma: Object.fromEntries(claves.map((c) => [c, 0])) };
      g.n += 1;
      for (const c of claves) g.suma[c] += Number(d[c]);
      grupos.set(a, g);
    }
    return [...grupos].sort(([a], [b]) => a.localeCompare(b)).map(([a, g]) => ({
      fecha: a,
      ...Object.fromEntries(claves.map((c) => [c, g.suma[c] / g.n])),
    })) as PuntoSerie[];
  }, [visibles, serie.clave, comparar]);

  const eje = { fill: "var(--dim)", fontSize: 10.5, fontFamily: "var(--font-mono)" };
  const idGradiente = `relleno-${serie.clave}`;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented opciones={VISTAS} valor={vista} onChange={setVista} etiqueta="Tipo de gráfico" />
        {conRangos && <Segmented opciones={RANGOS} valor={rango} onChange={setRango} etiqueta="Rango de tiempo" />}
      </div>
      <div style={{ height: alto }} className="max-sm:h-[260px]!">
        <ResponsiveContainer width="100%" height="100%">
          {vista === "Barras por año" ? (
            <BarChart data={porAnio} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2}>
              <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4" />
              <XAxis dataKey="fecha" tick={eje} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
              <YAxis tick={eje} tickFormatter={(v: number) => num(v)} tickLine={false} axisLine={false} width={44} />
              <Tooltip
                content={(props) => <Detalle {...(props as TooltipContentProps<number, string>)} serie={serie} extras={extras} comparar={comparar} anual />}
                cursor={{ fill: "var(--panel-2)" }}
              />
              {comparar && <Bar dataKey={comparar.clave} fill="var(--neutral)" isAnimationActive={false} />}
              <Bar dataKey={serie.clave} fill={`var(--${serie.color})`} isAnimationActive={false} />
            </BarChart>
          ) : (
          <ComposedChart data={visibles} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={idGradiente} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={`var(--${serie.color})`} stopOpacity={0.22} />
                <stop offset="100%" stopColor={`var(--${serie.color})`} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4" />
            <XAxis
              dataKey="fecha"
              ticks={marcas}
              tickFormatter={(f: string) => (rango === "24 meses" ? mesTexto(f) : f.slice(0, 4))}
              tick={{ fill: "var(--dim)", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              minTickGap={16}
            />
            <YAxis
              tick={{ fill: "var(--dim)", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
              tickFormatter={(v: number) => num(v)}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip
              content={(props) => <Detalle {...(props as TooltipContentProps<number, string>)} serie={serie} extras={extras} comparar={comparar} anual={false} />}
              cursor={{ stroke: "var(--dim)", strokeWidth: 1 }}
            />
            {referencia && (
              <ReferenceLine
                y={referencia.valor}
                stroke="var(--dim)"
                strokeDasharray="4 4"
                label={{ value: referencia.etiqueta, position: "insideBottomRight", fill: "var(--dim)", fontSize: 10.5, fontFamily: "var(--font-mono)" }}
              />
            )}
            {comparar && (
              <Line type="monotone" dataKey={comparar.clave} stroke="var(--dim)" strokeWidth={1.25} strokeDasharray="4 3" dot={false} activeDot={false} isAnimationActive={false} />
            )}
            <Area
              type="monotone"
              dataKey={serie.clave}
              name={serie.nombre}
              stroke={`var(--${serie.color})`}
              strokeWidth={1.75}
              fill={`url(#${idGradiente})`}
              activeDot={{ r: 3.5, strokeWidth: 0, fill: `var(--${serie.color})` }}
              isAnimationActive={false}
            />
          </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
