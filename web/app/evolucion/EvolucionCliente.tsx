"use client";
// Parte interactiva de Evolución: los filtros y los gráficos se recalculan en el navegador.
import { useMemo, useState } from "react";
import Chips from "@/components/Chips";
import ProductionChart from "@/components/ProductionChart";
import { Card, CardBody, CardHeader, Fila } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import type { Evolucion } from "@/lib/datos";
import { anioDe, kbblD, mmm3D, num, pct, sumarPor } from "@/lib/formato";

export default function EvolucionCliente({ filas }: { filas: Evolucion[] }) {
  const anioMax = Math.max(...filas.map((f) => anioDe(f.fecha)));
  const grupos = useMemo(
    () => [...sumarPor(filas, (f) => f.grupo, (f) => f.prod_pet)].sort((a, b) => b[1] - a[1]).map(([g]) => g),
    [filas],
  );
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [desde, setDesde] = useState(2018);
  const [hasta, setHasta] = useState(anioMax);

  // Sumamos todas las empresas elegidas, mes por mes
  const mensual = useMemo(() => {
    // "tot*" = Vaca Muerta completa, para comparar contra las empresas elegidas
    const porMes = new Map<string, { pet: number; gas: number; pozos: number; totPet: number; totGas: number }>();
    for (const f of filas) {
      const anio = anioDe(f.fecha);
      if (anio < desde || anio > hasta) continue;
      const m = porMes.get(f.fecha) ?? { pet: 0, gas: 0, pozos: 0, totPet: 0, totGas: 0 };
      m.totPet += f.prod_pet;
      m.totGas += f.prod_gas;
      if (!elegidas.length || elegidas.includes(f.grupo)) {
        m.pet += f.prod_pet;
        m.gas += f.prod_gas;
        m.pozos += f.pozos;
      }
      porMes.set(f.fecha, m);
    }
    return [...porMes]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([fecha, m]) => ({
        fecha,
        petroleo: kbblD(m.pet, fecha),
        gas: mmm3D(m.gas, fecha),
        pozos: m.pozos,
        petroleoTotal: kbblD(m.totPet, fecha),
        gasTotal: mmm3D(m.totGas, fecha),
      }));
  }, [filas, elegidas, desde, hasta]);

  // Promedio de cada año
  const anual = useMemo(() => {
    const porAnio = new Map<number, { pet: number; gas: number; pozos: number; n: number }>();
    for (const m of mensual) {
      const a = porAnio.get(anioDe(m.fecha)) ?? { pet: 0, gas: 0, pozos: 0, n: 0 };
      porAnio.set(anioDe(m.fecha), { pet: a.pet + m.petroleo, gas: a.gas + m.gas, pozos: a.pozos + m.pozos, n: a.n + 1 });
    }
    const lista = [...porAnio].sort(([a], [b]) => a - b);
    return lista.map(([anio, a], i) => {
      const pet = a.pet / a.n;
      const previo = i > 0 ? lista[i - 1][1].pet / lista[i - 1][1].n : null;
      return { anio, pet, gas: a.gas / a.n, pozos: a.pozos / a.n, crec: previo ? (pet / previo - 1) * 100 : null };
    });
  }, [mensual]);

  const tituloEmpresas = elegidas.length ? elegidas.join(", ") : "todas las empresas";
  const anios = Array.from({ length: anioMax - 2013 + 1 }, (_, i) => String(2013 + i));

  return (
    <>
      <Fila>
        <Card className="space-y-5 py-6">
          <div>
            <p className="rotulo mb-2">Empresas</p>
            <Chips opciones={grupos} elegidas={elegidas} onChange={setElegidas} />
          </div>
          <div className="flex flex-wrap gap-4">
            <Select etiqueta="Desde" valor={String(desde)} opciones={anios} onChange={(v) => setDesde(Math.min(Number(v), hasta))} />
            <Select etiqueta="Hasta" valor={String(hasta)} opciones={anios} onChange={(v) => setHasta(Math.max(Number(v), desde))} />
          </div>
        </Card>
      </Fila>

      {mensual.length === 0 ? (
        <p className="py-8 text-sm text-muted">No hay datos para ese filtro.</p>
      ) : (
        <>
          <Fila className="xl:grid-cols-2">
            <Card>
              <CardHeader titulo="Petróleo" descripcion={`Miles de barriles por día · ${tituloEmpresas}`} />
              <CardBody>
                <ProductionChart
                  datos={mensual}
                  conRangos={false}
                  rangoInicial="Todo"
                  comparar={elegidas.length ? { clave: "petroleoTotal", nombre: "Total Vaca Muerta" } : undefined}
                  serie={{ clave: "petroleo", nombre: "Petróleo", unidad: "mil bbl/d", color: elegidas.length ? "empresa" : "oil", decimales: 1 }}
                  extras={[
                    { clave: "gas", nombre: "Gas", unidad: "MMm³/d", decimales: 1 },
                    { clave: "pozos", nombre: "Pozos en producción", unidad: "" },
                  ]}
                />
              </CardBody>
            </Card>
            <Card>
              <CardHeader titulo="Gas" descripcion={`Millones de m³ por día · ${tituloEmpresas}`} />
              <CardBody>
                <ProductionChart
                  datos={mensual}
                  conRangos={false}
                  rangoInicial="Todo"
                  comparar={elegidas.length ? { clave: "gasTotal", nombre: "Total Vaca Muerta" } : undefined}
                  serie={{ clave: "gas", nombre: "Gas", unidad: "MMm³/d", color: "gas", decimales: 1 }}
                  extras={[
                    { clave: "petroleo", nombre: "Petróleo", unidad: "mil bbl/d", decimales: 1 },
                    { clave: "pozos", nombre: "Pozos en producción", unidad: "" },
                  ]}
                />
              </CardBody>
            </Card>
          </Fila>
          <p className="border-b border-border py-4 text-xs text-dim">
            El gas sube en invierno y baja en verano porque acompaña la demanda de calefacción. El petróleo, en cambio,
            crece de forma más pareja.
          </p>

          <Fila>
          <Card>
            <CardHeader titulo="Promedio de cada año" descripcion="El último año puede estar incompleto: es el promedio de los meses publicados hasta ahora." />
            <CardBody className="overflow-x-auto">
              <table className="w-full tabular text-[13px]">
                <thead>
                  <tr className="border-b border-border text-left rotulo">
                    <th className="py-2 pr-4 font-medium">Año</th>
                    <th className="py-2 pr-4 text-right font-medium">Petróleo (mil bbl/d)</th>
                    <th className="py-2 pr-4 text-right font-medium">Gas (MMm³/d)</th>
                    <th className="hidden py-2 pr-4 text-right font-medium sm:table-cell">Pozos en producción</th>
                    <th className="py-2 text-right font-medium">Crec. petróleo</th>
                  </tr>
                </thead>
                <tbody>
                  {anual.map((a) => (
                    <tr key={a.anio} className="border-b border-border/60 last:border-0">
                      <td className="py-2 pr-4 tabular text-dim">{a.anio}</td>
                      <td className="py-2 pr-4 text-right text-fg">{num(a.pet, 1)}</td>
                      <td className="py-2 pr-4 text-right text-fg">{num(a.gas, 1)}</td>
                      <td className="hidden py-2 pr-4 text-right text-fg sm:table-cell">{num(a.pozos)}</td>
                      <td className={`py-2 text-right ${a.crec === null ? "text-muted" : a.crec >= 0 ? "text-up" : "text-down"}`}>
                        {a.crec === null ? "—" : `${a.crec >= 0 ? "▲" : "▼"} ${pct(a.crec)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
          </Fila>
        </>
      )}
    </>
  );
}
