// Página de inicio, en clave editorial: titulares con datos concretos, gráficos reales (no ilustraciones)
// y una nota metodológica visible. Todos los números salen de los datos: se actualizan solos cada mes.
import Link from "next/link";
import {
  GraficoPortada,
  InfografiaPozo,
  MiniBarras,
  MiniLinea,
  MiniMapa,
  MiniRanking,
} from "@/components/inicio/Graficos";
import { cargarDiseno, cargarEmpresas, cargarInfo, cargarPozos, cargarResumen } from "@/lib/datos";
import { anioDe, fechaLarga, mesLargo, mesTexto, num, restarMeses } from "@/lib/formato";
import { calcularParticipacion } from "@/lib/indicadores";

const ANIO_INICIO = 2013; // desde acá la producción de Vaca Muerta empieza a ser relevante
const ANIOS_ATRAS = 7; // comparación del titular: mismo mes, siete años antes
const REPO = "https://github.com/Nahumanas/Vaca_Muerta_App";
const PORTAL = "https://datos.energia.gob.ar";

const rotulo = "rotulo mb-3";
const h2 = "font-serif text-3xl font-medium leading-tight tracking-tight text-fg sm:text-[2.6rem]";
const parrafo = "text-[16px] leading-[1.7] text-muted";

export default function Inicio() {
  const resumen = cargarResumen();
  const info = cargarInfo();
  const ultimo = resumen[resumen.length - 1];

  // Titular: mismo mes, siete años antes (comparar meses iguales evita mezclar un promedio anual con un récord)
  const antes = resumen.find((r) => r.fecha === restarMeses(ultimo.fecha, ANIOS_ATRAS * 12)) ?? resumen[0];
  const porPozo = (r: typeof ultimo) => (r.petroleo_kbbl_d * 1000) / r.pozos_activos;

  // Empresas: participación en el petróleo de los últimos 12 meses
  const desde12 = restarMeses(ultimo.fecha, 11);
  const participacion = calcularParticipacion(cargarEmpresas().filter((e) => e.fecha >= desde12), "pet");
  const [lider, segunda] = participacion;

  // Diseño de pozos: primer año de la serie contra el último año completo
  const anioCerrado = ultimo.fecha.endsWith("-12") ? anioDe(ultimo.fecha) : anioDe(ultimo.fecha) - 1;
  const diseno = cargarDiseno();
  const aDiseno = (anio: number) => {
    const d = diseno.find((x) => x.anio_fractura === anio)!;
    return { anio, rama: d.rama_m, etapas: d.etapas, pozos: d.pozos };
  };
  const dIni = aDiseno(ANIO_INICIO);
  const dFin = aDiseno(anioCerrado);
  const metros = (m: number) => num(Math.round(m / 10) * 10);

  // Series para los gráficos
  const portada = resumen.filter((r) => r.fecha >= `${ANIO_INICIO}-01`).map((r) => ({ fecha: r.fecha, valor: r.petroleo_kbbl_d }));
  const anuales = Array.from({ length: anioCerrado - ANIO_INICIO + 1 }, (_, i) => {
    const meses = resumen.filter((r) => anioDe(r.fecha) === ANIO_INICIO + i);
    return meses.reduce((s, r) => s + r.petroleo_kbbl_d, 0) / meses.length;
  });

  const cifras = [
    { valor: `${num(ultimo.petroleo_kbbl_d, 1)} mil`, texto: "barriles de petróleo por día", nota: mesTexto(ultimo.fecha) },
    { valor: num(ultimo.gas_MMm3_d, 1), texto: "millones de m³ de gas por día", nota: mesTexto(ultimo.fecha) },
    { valor: num(ultimo.pozos_activos), texto: "pozos en producción", nota: mesTexto(ultimo.fecha) },
    { valor: `${num(info.pct_petroleo_vm, 1)}%`, texto: "del petróleo no convencional del país salió de Vaca Muerta", nota: "toda la serie" },
  ];

  const secciones = [
    {
      href: "/resumen",
      titulo: "Resumen",
      texto: "El último mes en cifras, la curva de petróleo y gas y el ranking de empresas. Tocá una empresa y el gráfico muestra solo la suya contra el total.",
      mini: <MiniLinea valores={resumen.slice(-36).map((r) => r.petroleo_kbbl_d)} />,
    },
    {
      href: "/evolucion",
      titulo: "Evolución",
      texto: `El promedio de cada año desde ${ANIO_INICIO}, mes a mes o en barras, filtrado por la empresa que elijas.`,
      mini: <MiniBarras valores={anuales} />,
    },
    {
      href: "/empresas",
      titulo: "Empresas",
      texto: `${lider.grupo} produjo el ${num(lider.pct, 1)}% del petróleo de los últimos doce meses y ${segunda.grupo} el ${num(segunda.pct, 1)}%. Cómo cambió ese reparto año a año.`,
      mini: <MiniRanking filas={participacion.slice(0, 5)} />,
    },
    {
      href: "/mapa",
      titulo: "Mapa",
      texto: `Los ${num(info.pozos)} pozos de la base en su ubicación oficial, coloreados según el petróleo que produjeron.`,
      mini: <MiniMapa puntos={cargarPozos()} />,
    },
  ];

  const ficha: [string, React.ReactNode][] = [
    [
      "Fuente oficial",
      <a key="f" href={PORTAL} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-border underline-offset-4 hover:decoration-oil">
        Secretaría de Energía de la Nación
      </a>,
    ],
    [
      "Conjuntos de datos",
      <span key="d" className="space-y-1">
        <a href={`${PORTAL}/dataset/produccion-de-petroleo-y-gas-por-pozo`} target="_blank" rel="noopener noreferrer" className="block text-fg underline decoration-border underline-offset-4 hover:decoration-oil">
          Producción de petróleo y gas por pozo (Capítulo IV)
        </a>
        <a href={`${PORTAL}/dataset/datos-de-fractura-de-pozos-adjunto-iv`} target="_blank" rel="noopener noreferrer" className="block text-fg underline decoration-border underline-offset-4 hover:decoration-oil">
          Datos de fractura de pozos (Adjunto IV)
        </a>
      </span>,
    ],
    ["Cobertura", <span key="c" className="tabular text-fg">{mesTexto(resumen[0].fecha)} – {mesTexto(ultimo.fecha)}</span>],
    ["Último mes publicado", <span key="u" className="text-fg">{mesLargo(ultimo.fecha)}</span>],
    ["Última corrida del proceso", <span key="a" className="text-fg">{info.actualizado ? fechaLarga(info.actualizado) : "—"}</span>],
    ["Frecuencia", "Un proceso automático revisa el portal todos los lunes. La Secretaría publica cada mes, con cerca de un mes de rezago."],
    ["Pozos procesados", <span key="p" className="tabular text-fg">{num(info.pozos)}</span>],
    ["Pozos con datos de fractura y 12 meses de producción", <span key="m" className="tabular text-fg">{num(info.pozos_modelo)}</span>],
  ];

  return (
    <>
      {/* Portada: título, bajada y el gráfico real de la producción */}
      <section className="grid items-end gap-10 border-b border-border pt-10 pb-12 sm:pt-16 lg:grid-cols-[1fr_1.15fr]">
        <div className="lg:pb-6">
          <p className={rotulo}>Monitor de producción · Datos de la Secretaría de Energía</p>
          <h1 className="font-serif text-6xl font-medium leading-[0.98] tracking-tight text-fg sm:text-[5.5rem]">
            Vaca Muerta, mes a mes
          </h1>
          <p className={`mt-6 max-w-xl ${parrafo} sm:text-lg`}>
            Cuánto petróleo y gas produce la formación, qué empresas lo producen y cómo cambiaron los pozos. Con los
            datos que publica la Secretaría de Energía de la Nación, procesados pozo por pozo.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/resumen" className="bg-oil px-5 py-2.5 text-sm font-medium text-bg hover:opacity-90">
              Abrir el panel
            </Link>
            <a href="#fuentes" className="text-sm text-muted underline decoration-border underline-offset-4 hover:text-fg hover:decoration-oil">
              Cómo se armó este panel
            </a>
          </div>
        </div>
        <figure>
          <GraficoPortada serie={portada} marcas={[antes.fecha, ultimo.fecha]} />
          <figcaption className="mt-2 text-xs text-dim">
            Petróleo de Vaca Muerta, en miles de barriles por día, desde {mesLargo(portada[0].fecha)} hasta {mesLargo(ultimo.fecha)}.
          </figcaption>
        </figure>
      </section>

      {/* Cifras del último mes */}
      <section className="grid grid-cols-2 border-b border-border lg:grid-cols-4" aria-label="Cifras del último mes">
        {cifras.map((c, i) => (
          <div key={c.texto} className={`py-7 lg:px-8 lg:first:pl-0 ${i % 2 ? "pl-5" : "pr-3"} ${i > 0 ? "lg:border-l lg:border-border" : ""}`}>
            <p className="tabular text-3xl text-fg sm:text-4xl">{c.valor}</p>
            <p className="mt-2 text-sm leading-snug text-muted">{c.texto}</p>
            <p className="rotulo mt-1.5">{c.nota}</p>
          </div>
        ))}
      </section>

      {/* La historia en datos */}
      <section className="grid gap-x-16 gap-y-8 border-b border-border py-12 sm:py-16 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className={rotulo}>Producción</p>
          <h2 className={h2}>
            De {num(antes.petroleo_kbbl_d)} mil a {num(ultimo.petroleo_kbbl_d)} mil barriles diarios en {ANIOS_ATRAS} años
          </h2>
        </div>
        <div className={`space-y-5 ${parrafo} lg:pt-8`}>
          <p>
            En {mesLargo(antes.fecha)} Vaca Muerta producía <span className="tabular text-fg">{num(antes.petroleo_kbbl_d, 1)} mil</span>{" "}
            barriles de petróleo por día. En {mesLargo(ultimo.fecha)} fueron{" "}
            <span className="tabular text-fg">{num(ultimo.petroleo_kbbl_d, 1)} mil</span>,{" "}
            <span className="tabular text-fg">{num(ultimo.petroleo_kbbl_d / antes.petroleo_kbbl_d, 1)}</span> veces más.
          </p>
          <p>
            No se explica solo por la cantidad de pozos. Los pozos en producción pasaron de{" "}
            <span className="tabular text-fg">{num(antes.pozos_activos)}</span> a{" "}
            <span className="tabular text-fg">{num(ultimo.pozos_activos)}</span>, pero el promedio por pozo también subió:
            de <span className="tabular text-fg">{num(porPozo(antes))}</span> a{" "}
            <span className="tabular text-fg">{num(porPozo(ultimo))}</span> barriles diarios.
          </p>
          <p>
            Una parte de esa mejora está en cómo se perforan los pozos.
          </p>
        </div>
      </section>

      {/* Infografía a escala del diseño de los pozos */}
      <section className="grid gap-x-16 gap-y-8 border-b border-border py-12 sm:py-16 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className={rotulo}>Diseño de pozos</p>
          <h2 className={h2}>
            La rama horizontal pasó de {metros(dIni.rama)} a {metros(dFin.rama)} metros
          </h2>
          <p className={`mt-5 ${parrafo}`}>
            Un pozo de Vaca Muerta baja en vertical hasta la formación y después sigue en horizontal dentro de la roca.
            Esa rama se fractura por tramos, llamados etapas, para que el petróleo y el gas fluyan hacia el pozo. Más
            metros y más etapas significan más roca en contacto con el pozo.
          </p>
        </div>
        <figure className="lg:pt-8">
          <InfografiaPozo antes={dIni} despues={dFin} />
          <figcaption className="mt-3 text-xs leading-relaxed text-dim">
            Dibujo a escala del pozo típico (mediana) de cada año: {num(dIni.pozos)} pozos con datos completos de fractura en{" "}
            {dIni.anio} y {num(dFin.pozos)} en {dFin.anio}. Con tan pocos pozos, el valor de {dIni.anio} es orientativo.
            Fuente: Secretaría de Energía, datos de fractura (Adjunto IV).
          </figcaption>
        </figure>
      </section>

      {/* Qué hay en el panel: lista editorial con miniaturas reales */}
      <section className="border-b border-border py-12 sm:py-16">
        <p className={rotulo}>El panel</p>
        <h2 className={h2}>Qué hay en cada sección</h2>
        <ul className="mt-8 border-t border-border">
          {secciones.map((s) => (
            <li key={s.href} className="border-b border-border">
              <Link href={s.href} className="group grid items-center gap-5 py-6 sm:grid-cols-[168px_1fr_auto] sm:gap-8">
                <div className="w-40 sm:w-full">{s.mini}</div>
                <div>
                  <p className="font-serif text-2xl font-medium text-fg group-hover:text-oil">{s.titulo}</p>
                  <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-muted">{s.texto}</p>
                </div>
                <span className="text-sm text-dim group-hover:text-oil" aria-hidden>
                  Abrir →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Nota metodológica */}
      <section id="fuentes" className="scroll-mt-16 py-12 sm:py-16">
        <p className={rotulo}>Nota metodológica</p>
        <h2 className={h2}>Cómo se armó este panel</h2>
        <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[1.3fr_1fr]">
          <div className={`space-y-5 ${parrafo}`}>
            {/* Punto y aparte: cada oración en su propio renglón, como lo pidió Nahuel */}
            <div className="space-y-3 font-serif text-xl leading-relaxed text-fg">
              <p>Soy Nahuel Mansilla, estudiante de Ciencia de Datos.</p>
              <p>Armé este panel para seguir con datos públicos a Vaca Muerta, la principal formación de petróleo y gas del país.</p>
              <p>
                Yo mismo descargo los datos oficiales, los limpio y armo los gráficos; el código está publicado para que
                cualquiera pueda revisar cómo se calcula cada número.
              </p>
            </div>
            <p>
              <strong className="font-medium text-fg">Qué entra.</strong> Del conjunto de producción por pozo se toman los
              registros cuya formación es Vaca Muerta. La producción negativa, que no tiene sentido físico, se lleva a cero.
              Un pozo cuenta como «en producción» en un mes si informó petróleo o gas mayor a cero.
            </p>
            <p>
              <strong className="font-medium text-fg">Unidades.</strong> El petróleo se informa en metros cúbicos por mes y
              se pasa a barriles (1 m³ = 6,2898 barriles) y a valores diarios, dividiendo por los días de cada mes. El gas se
              muestra en millones de m³ por día.
            </p>
            <p>
              <strong className="font-medium text-fg">Empresas.</strong> Una misma operadora aparece con varios códigos por
              cambios de razón social. Se agrupan por grupo empresario: por ejemplo, YSUR se suma a YPF.
            </p>
            <p>
              <strong className="font-medium text-fg">Diseño de pozos.</strong> De los datos de fractura se descartan los
              registros sin rama horizontal, sin agua inyectada o con presiones imposibles (fuera de 1 a 20.000 psi). Si un
              pozo se fracturó más de una vez, se usa la primera. Los valores por año son medianas, que no se mueven por unos
              pocos pozos extremos.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm">
              <a href={REPO} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-border underline-offset-4 hover:decoration-oil">
                Código completo en GitHub ↗
              </a>
              <a href={`${REPO}/blob/main/notebooks/02_limpieza.ipynb`} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-border underline-offset-4 hover:decoration-oil">
                Cuaderno de limpieza de datos ↗
              </a>
            </div>
          </div>

          <aside>
            <h3 className="border-b border-fg pb-2 text-sm font-medium tracking-wide text-fg uppercase">Ficha técnica de los datos</h3>
            <dl className="text-sm">
              {ficha.map(([clave, valor]) => (
                <div key={clave} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 border-b border-border py-3">
                  <dt className="text-dim">{clave}</dt>
                  <dd className="text-muted">{valor}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}
