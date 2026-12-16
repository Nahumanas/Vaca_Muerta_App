// Página de inicio: presenta el proyecto, qué se puede ver, por qué importa y de dónde salen los datos.
// Los números salen de los datos reales: se actualizan solos cuando llega un mes nuevo.
import Link from "next/link";
import { IlustracionBarras, IlustracionPozo, IlustracionPuntos } from "@/components/inicio/Ilustraciones";
import { cargarInfo, cargarResumen } from "@/lib/datos";
import { mesTexto, num } from "@/lib/formato";

const SECCIONES = [
  { href: "/resumen", titulo: "Resumen", texto: "Los indicadores clave, la evolución del petróleo y el gas, y quién produce más." },
  { href: "/evolucion", titulo: "Evolución", texto: "Cuánto creció Vaca Muerta y a qué ritmo. Elegí empresas y compará su curva con el total." },
  { href: "/empresas", titulo: "Empresas", texto: "El reparto del mercado: participación de cada operadora y cómo cambió con los años." },
  { href: "/mapa", titulo: "Mapa", texto: "Cada pozo en su lugar, con su producción, para ver dónde se concentra la actividad." },
];

const titulo = "font-serif text-xl font-semibold tracking-tight text-fg sm:text-2xl";

export default function Inicio() {
  const resumen = cargarResumen();
  const info = cargarInfo();
  const ultimo = resumen[resumen.length - 1];
  const base = resumen.filter((r) => r.fecha.startsWith("2019"));
  const petBase = base.reduce((s, r) => s + r.petroleo_kbbl_d, 0) / base.length;

  const cifras = [
    { valor: `${num(ultimo.petroleo_kbbl_d, 1)} mil`, rotulo: "barriles de petróleo por día", sub: mesTexto(ultimo.fecha) },
    { valor: num(ultimo.gas_MMm3_d, 1), rotulo: "millones de m³ de gas por día", sub: mesTexto(ultimo.fecha) },
    { valor: num(info.pozos), rotulo: "pozos en la base de datos", sub: `desde ${resumen[0].fecha.slice(0, 4)}` },
    { valor: `${num(info.pct_petroleo_vm, 1)}%`, rotulo: "del petróleo no convencional del país", sub: "es de Vaca Muerta" },
  ];

  return (
    <>
      {/* Portada */}
      <section className="grid items-center gap-10 border-b border-border py-10 sm:py-16 lg:grid-cols-2">
        <div>
          <p className="rotulo mb-4">Datos oficiales · Secretaría de Energía de la Nación</p>
          <h1 className="font-serif text-5xl font-semibold leading-[1.02] tracking-tight text-fg sm:text-7xl">
            Vaca Muerta,
            <br />
            <span className="text-oil">mes a mes.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Un panel para entender cuánto petróleo y gas produce la formación que cambió la matriz energética argentina,
            pozo por pozo, empresa por empresa. Datos públicos, ordenados y fáciles de leer.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/resumen" className="bg-oil px-5 py-2.5 tabular text-xs uppercase tracking-wider text-bg hover:opacity-90">
              Ver el panel →
            </Link>
            <a href="#fuentes" className="border border-border px-5 py-2.5 tabular text-xs uppercase tracking-wider text-muted hover:border-dim hover:text-fg">
              De dónde salen los datos
            </a>
          </div>
        </div>
        <IlustracionBarras className="w-full" />
      </section>

      {/* Cifras en vivo */}
      <section className="grid grid-cols-2 border-b border-border lg:grid-cols-4" aria-label="Cifras del último mes">
        {cifras.map((c, i) => (
          <div key={c.rotulo} className={`px-0 py-6 sm:py-8 lg:px-8 ${i % 2 ? "pl-4" : ""} lg:first:pl-0`}>
            <p className="tabular text-3xl font-medium text-fg sm:text-4xl">{c.valor}</p>
            <p className="mt-1.5 text-sm text-muted">{c.rotulo}</p>
            <p className="rotulo mt-1">{c.sub}</p>
          </div>
        ))}
      </section>

      {/* Qué vas a ver */}
      <section className="border-b border-border py-10 sm:py-14">
        <p className="rotulo mb-2">Qué vas a ver</p>
        <h2 className={titulo}>Cuatro vistas, una misma base de datos</h2>
        <div className="mt-8 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {SECCIONES.map((s, i) => (
            <Link key={s.href} href={s.href} className="group bg-bg p-5 transition-colors hover:bg-panel-2 sm:p-6">
              <p className="tabular text-[11px] text-dim">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 font-serif text-lg font-semibold text-fg">{s.titulo}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.texto}</p>
              <p className="mt-4 tabular text-[11px] uppercase tracking-wider text-dim group-hover:text-oil">Abrir →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Por qué importa */}
      <section className="grid items-center gap-10 border-b border-border py-10 sm:py-14 lg:grid-cols-2">
        <div>
          <p className="rotulo mb-2">Por qué importa</p>
          <h2 className={titulo}>La energía que se produce hoy define la economía de mañana</h2>
          <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted">
            <p>
              Vaca Muerta es una de las mayores reservas de petróleo y gas no convencional del mundo. Con los pozos
              horizontales y la fractura en etapas, su producción de petróleo se multiplicó: de <span className="tabular text-fg">{num(petBase)} mil</span> barriles diarios en 2019
              (promedio) a <span className="tabular text-fg">{num(ultimo.petroleo_kbbl_d)} mil</span> en{" "}
              {mesTexto(ultimo.fecha)}.
            </p>
            <p>
              Ese crecimiento pesa en el empleo y las inversiones de las provincias productoras, en las exportaciones y en
              el abastecimiento de gas para hogares e industrias. Por eso conviene mirarlo con datos: cuánto se produce,
              quién lo produce y qué tan eficiente es cada pozo.
            </p>
          </div>
        </div>
        <IlustracionPozo className="w-full border border-border" />
      </section>

      {/* Mapa / ilustración secundaria + cómo se lee */}
      <section className="grid items-center gap-10 border-b border-border py-10 sm:py-14 lg:grid-cols-2">
        <IlustracionPuntos className="order-2 w-full lg:order-1" />
        <div className="order-1 lg:order-2">
          <p className="rotulo mb-2">Cómo leerlo</p>
          <h2 className={titulo}>Del dato crudo a la decisión</h2>
          <ul className="mt-5 divide-y divide-border text-[15px] leading-relaxed text-muted">
            <li className="py-3 first:pt-0">
              <strong className="font-medium text-fg">Mensual:</strong> cada punto es un mes. Cambiá a “Barras por año”
              para ver el promedio anual y comparar de un vistazo.
            </li>
            <li className="py-3">
              <strong className="font-medium text-fg">Empresas:</strong> elegí una y su curva se dibuja contra el total de
              Vaca Muerta.
            </li>
            <li className="py-3">
              <strong className="font-medium text-fg">Pozos:</strong> el mapa muestra cada pozo; cuanto más claro, más
              petróleo.
            </li>
          </ul>
        </div>
      </section>

      {/* Fuentes */}
      <section id="fuentes" className="scroll-mt-16 py-10 sm:py-14">
        <p className="rotulo mb-2">Fuentes oficiales</p>
        <h2 className={titulo}>De dónde salen los datos</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-medium text-fg">Origen</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Secretaría de Energía de la Nación, datos abiertos: producción de petróleo y gas por pozo (Capítulo IV) y
              datos de fractura (Adjunto IV), filtrados a la formación Vaca Muerta.
            </p>
            <a
              href="https://datos.gob.ar/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block tabular text-[11px] uppercase tracking-wider text-oil hover:text-fg"
            >
              Datos abiertos del Estado ↗
            </a>
          </div>
          <div>
            <h3 className="text-sm font-medium text-fg">Actualización</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Los datos se descargan y procesan cada semana. La Secretaría los publica con cerca de un mes de rezago: hoy
              el último dato es <span className="tabular text-fg">{mesTexto(ultimo.fecha)}</span>.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-fg">Código abierto</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              El procesamiento y esta web son públicos: podés revisar cómo se calcula cada número.
            </p>
            <a
              href="https://github.com/Nahumanas/Vaca_Muerta_App"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block tabular text-[11px] uppercase tracking-wider text-oil hover:text-fg"
            >
              Ver el código en GitHub ↗
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
