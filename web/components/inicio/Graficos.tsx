// Gráficos de la página de inicio, dibujados en SVG con los DATOS REALES (nada de ilustraciones inventadas).
// Son componentes de servidor: se calculan al construir la web y llegan al navegador como SVG liviano.
// Usan las variables de color de la web, así que cambian solos con el tema claro/oscuro.
import { mesTexto, num } from "@/lib/formato";

const MONO = "var(--font-mono)";

// Escala lineal: lleva un valor del dominio [d0, d1] al rango [r0, r1]
const escala = (d0: number, d1: number, r0: number, r1: number) => (v: number) =>
  r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);

// ---------------------------------------------------------------------------------------------
// Portada: petróleo mes a mes, con puntos anotados (por ejemplo, hace 7 años y el último mes)
export function GraficoPortada({
  serie,
  marcas,
}: {
  serie: { fecha: string; valor: number }[];
  marcas: string[]; // fechas a anotar ("2019-10", "2026-10")
}) {
  const W = 640, H = 380, izq = 16, der = 64, arriba = 24, abajo = 28;
  const maximo = Math.ceil(Math.max(...serie.map((s) => s.valor)) / 200) * 200;
  const x = escala(0, serie.length - 1, izq, W - der);
  const y = escala(0, maximo, H - abajo, arriba);
  const linea = serie.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(s.valor).toFixed(1)}`).join("");
  const area = `${linea}L${x(serie.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const guias = Array.from({ length: maximo / 200 + 1 }, (_, i) => i * 200);
  // Un año sí y uno no en el eje, para que no se amontonen
  const anios = serie
    .map((s, i) => [s.fecha, i] as const)
    .filter(([f]) => f.endsWith("-01") && Number(f.slice(0, 4)) % 2 === 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Producción de petróleo de Vaca Muerta, mes a mes">
      {guias.map((g) => (
        <g key={g}>
          <line x1={izq} x2={W - der} y1={y(g)} y2={y(g)} stroke={g ? "var(--grid)" : "var(--dim)"} strokeWidth={g ? 1 : 0.75} />
          <text x={W - der + 6} y={y(g) + 3.5} fontSize="10.5" fontFamily={MONO} fill="var(--dim)">
            {g ? `${num(g)} mil` : "0"}
          </text>
        </g>
      ))}
      {anios.map(([f, i]) => (
        <text key={f} x={x(i)} y={H - 8} fontSize="10.5" fontFamily={MONO} fill="var(--dim)" textAnchor="middle">
          {f.slice(0, 4)}
        </text>
      ))}
      <path d={area} fill="var(--oil-soft)" />
      <path d={linea} fill="none" stroke="var(--oil)" strokeWidth="1.75" strokeLinejoin="round" />
      {marcas.map((m) => {
        const i = serie.findIndex((s) => s.fecha === m);
        if (i < 0) return null;
        const ultimo = i === serie.length - 1;
        const tx = ultimo ? x(i) - 8 : x(i);
        const ancla = ultimo ? "end" : "middle";
        return (
          <g key={m}>
            <circle cx={x(i)} cy={y(serie[i].valor)} r="3.5" fill="var(--oil)" stroke="var(--bg)" strokeWidth="1.5" />
            <text x={tx} y={y(serie[i].valor) - 26} textAnchor={ancla} fontSize="10" fontFamily={MONO} fill="var(--dim)">
              {mesTexto(m).toUpperCase()}
            </text>
            <text x={tx} y={y(serie[i].valor) - 12} textAnchor={ancla} fontSize="11.5" fontFamily={MONO} fill="var(--fg)">
              {num(serie[i].valor, 1)} mil
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// Infografía A ESCALA: el pozo típico de un año contra el de otro (largo de rama y etapas de fractura)
export type DisenoPozo = { anio: number; rama: number; etapas: number; pozos: number };

export function InfografiaPozo({ antes, despues }: { antes: DisenoPozo; despues: DisenoPozo }) {
  const W = 640, H = 244, x0 = 24, x1 = W - 24;
  const largoMax = Math.ceil(Math.max(antes.rama, despues.rama) / 500) * 500;
  const x = escala(0, largoMax, x0, x1);
  const marcas = Array.from({ length: largoMax / 500 + 1 }, (_, i) => i * 500);

  const pozo = (d: DisenoPozo, base: number, color: string) => {
    const fin = x(d.rama);
    const n = Math.round(d.etapas);
    // Cada etapa de fractura es una marca corta sobre la rama, repartidas en partes iguales
    const etapas = Array.from({ length: n }, (_, i) => x0 + 14 + ((i + 0.5) * (fin - x0 - 14)) / n);
    return (
      <g>
        <text x={x0} y={base - 30} fontSize="19" fontFamily="var(--font-serif)" fill="var(--fg)">
          {d.anio}
        </text>
        <text x={x0 + 50} y={base - 31} fontSize="11" fontFamily={MONO} fill="var(--muted)">
          {num(Math.round(d.rama / 10) * 10)} m de rama · {num(d.etapas)} etapas
        </text>
        {/* el pozo baja y "dobla" hacia la horizontal */}
        <path d={`M${x0},${base - 18} Q${x0},${base} ${x0 + 14},${base}`} fill="none" stroke={color} strokeWidth="2" />
        <line x1={x0 + 14} x2={fin} y1={base} y2={base} stroke={color} strokeWidth="2" />
        {etapas.map((e, i) => (
          <line key={i} x1={e} x2={e} y1={base - 6} y2={base + 6} stroke={color} strokeWidth="1" />
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label={`Pozo típico de ${antes.anio}: ${num(antes.rama)} metros de rama y ${antes.etapas} etapas. De ${despues.anio}: ${num(despues.rama)} metros y ${despues.etapas} etapas.`}
    >
      {pozo(antes, 66, "var(--dim)")}
      {pozo(despues, 154, "var(--oil)")}
      {/* regla en metros */}
      <line x1={x0} x2={x1} y1={204} y2={204} stroke="var(--border)" />
      {marcas.map((m) => (
        <g key={m}>
          <line x1={x(m)} x2={x(m)} y1={200} y2={208} stroke="var(--dim)" />
          <text
            x={x(m)}
            y={226}
            fontSize="10.5"
            fontFamily={MONO}
            fill="var(--dim)"
            textAnchor={m === 0 ? "start" : m === largoMax ? "end" : "middle"}
          >
            {m === 0 ? "0" : m === largoMax ? `${num(m)} m` : num(m)}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// Miniaturas para la lista de secciones: cada una es un adelanto real de lo que hay adentro
const W = 168, H = 96;

export function MiniLinea({ valores }: { valores: number[] }) {
  const x = escala(0, valores.length - 1, 4, W - 4);
  const y = escala(Math.min(...valores) * 0.9, Math.max(...valores), H - 8, 10);
  const d = valores.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      <line x1="4" x2={W - 4} y1={H - 8} y2={H - 8} stroke="var(--border)" />
      <path d={d} fill="none" stroke="var(--oil)" strokeWidth="1.5" />
      <circle cx={x(valores.length - 1)} cy={y(valores[valores.length - 1])} r="2.5" fill="var(--oil)" />
    </svg>
  );
}

export function MiniBarras({ valores }: { valores: number[] }) {
  const ancho = (W - 8) / valores.length;
  const y = escala(0, Math.max(...valores), 0, H - 14);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      {valores.map((v, i) => (
        <rect
          key={i}
          x={4 + i * ancho + 1}
          y={H - 8 - y(v)}
          width={Math.max(ancho - 2, 1)}
          height={y(v)}
          fill={i === valores.length - 1 ? "var(--oil)" : "var(--neutral)"}
        />
      ))}
      <line x1="4" x2={W - 4} y1={H - 8} y2={H - 8} stroke="var(--border)" />
    </svg>
  );
}

export function MiniRanking({ filas }: { filas: { grupo: string; pct: number }[] }) {
  const alto = (H - 6) / filas.length;
  const x = escala(0, filas[0].pct, 0, W - 62);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      {filas.map((f, i) => (
        <g key={f.grupo}>
          <text x="0" y={6 + i * alto + alto / 2 + 3} fontSize="9" fontFamily={MONO} fill="var(--dim)">
            {f.grupo.length > 9 ? `${f.grupo.slice(0, 8)}.` : f.grupo}
          </text>
          <rect x="58" y={6 + i * alto + 2} width={x(f.pct)} height={alto - 5} fill={i === 0 ? "var(--oil)" : "var(--neutral)"} />
        </g>
      ))}
    </svg>
  );
}

export function MiniMapa({ puntos }: { puntos: { lat: number; lon: number }[] }) {
  // Encuadre con el 1% y el 99% de los pozos (como el mapa grande): unos pocos aislados no achican el dibujo
  const conDato = puntos.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  const q = (v: number[], x: number) => [...v].sort((m, n) => m - n)[Math.floor((v.length - 1) * x)];
  const [lo0, lo1] = [q(conDato.map((p) => p.lon), 0.01), q(conDato.map((p) => p.lon), 0.99)];
  const [la0, la1] = [q(conDato.map((p) => p.lat), 0.01), q(conDato.map((p) => p.lat), 0.99)];
  const validos = conDato.filter((p) => p.lon >= lo0 && p.lon <= lo1 && p.lat >= la0 && p.lat <= la1);
  // Misma escala en los dos ejes (corregida por la latitud) para no deformar el mapa
  const kx = Math.cos(((la0 + la1) / 2) * (Math.PI / 180));
  const s = Math.min((W - 8) / ((lo1 - lo0) * kx), (H - 8) / (la1 - la0));
  const ox = (W - (lo1 - lo0) * kx * s) / 2;
  const oy = (H - (la1 - la0) * s) / 2;
  // Un solo <path> con un "punto" por pozo: mucho más liviano que 3.500 círculos
  const d = validos
    .map((p) => `M${(ox + (p.lon - lo0) * kx * s).toFixed(1)},${(oy + (la1 - p.lat) * s).toFixed(1)}h0`)
    .join("");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
      <path d={d} stroke="var(--oil)" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
