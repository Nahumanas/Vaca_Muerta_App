"use client";
// Mapa de pozos con react-map-gl.
// Usamos MapLibre (la versión libre de Mapbox) con el mapa base gratuito de CARTO: no hace falta token.
// Para pasar a Mapbox: cambiar el import a "react-map-gl/mapbox", instalar mapbox-gl
// y pasar mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN} al <Map>. El resto queda igual.
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useState } from "react";
import Map, { Layer, NavigationControl, Popup, Source, type MapLayerMouseEvent } from "react-map-gl/maplibre";
import type { Pozo } from "@/lib/datos";
import { num } from "@/lib/formato";

const ESTILOS = {
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
};

// Escala de color (un solo tono, de tenue a intenso) según el petróleo acumulado, en escala logarítmica:
// hay pozos de 1 mil barriles y de más de 1 millón.
const RAMPA = {
  dark: ["#10264d", "#3b82f6", "#dbeafe"], // de azul oscuro a azul de datos y casi blanco
  light: ["#c3d3e4", "#1f5f9e", "#0b2540"], // azul petróleo
};

// Dónde cambia de color la escala, en log10 de miles de bbl: 1 mil, 100 mil y 2 millones de bbl.
// La usan los puntos Y la leyenda, así no se pueden desfasar.
const PARADAS = [0, 2, 3.3];
const MEDIO = `${(PARADAS[1] / PARADAS[2]) * 100}%`; // los 100 mil bbl caen al 61% de la barra, no al 50%

function useTema(): "dark" | "light" {
  const [tema, setTema] = useState<"dark" | "light">("light");
  useEffect(() => {
    const leer = () => setTema(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    leer();
    window.addEventListener("tema", leer);
    return () => window.removeEventListener("tema", leer);
  }, []);
  return tema;
}

type Hover = { lon: number; lat: number; pozo: Pozo } | null;

export default function WellMap({ pozos }: { pozos: Pozo[] }) {
  const tema = useTema();
  const [hover, setHover] = useState<Hover>(null);
  const [tactil, setTactil] = useState(false);
  useEffect(() => setTactil(window.matchMedia("(pointer: coarse)").matches), []);

  // Los pozos como GeoJSON (el formato que entiende el mapa)
  const geojson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: pozos.map((p, i) => ({
        type: "Feature" as const,
        id: i,
        geometry: { type: "Point" as const, coordinates: [p.lon, p.lat] },
        properties: { i, log: Math.log10(Math.max(p.pet_acum_kbbl, 0.1)) },
      })),
    }),
    [pozos],
  );

  const [c0, c1, c2] = RAMPA[tema];

  const encuadre = useMemo((): [number, number, number, number] => {
    // Usamos del 1% al 99% de los pozos: así unos pocos pozos aislados no achican todo el mapa
    const lons = pozos.map((p) => p.lon).sort((a, b) => a - b);
    const lats = pozos.map((p) => p.lat).sort((a, b) => a - b);
    const q = (v: number[], x: number) => v[Math.min(v.length - 1, Math.floor((v.length - 1) * x))];
    return [q(lons, 0.01), q(lats, 0.01), q(lons, 0.99), q(lats, 0.99)];
  }, [pozos]);

  const alMover = (e: MapLayerMouseEvent) => {
    const f = e.features?.[0];
    if (!f) return setHover(null);
    const pozo = pozos[Number(f.properties?.i)];
    setHover({ lon: pozo.lon, lat: pozo.lat, pozo });
  };

  return (
    <div className="relative h-[440px] w-full overflow-hidden sm:h-[600px]">
      <Map
        // El mapa arranca encuadrando todos los pozos (con un margen)
        initialViewState={{ bounds: encuadre, fitBoundsOptions: { padding: 40 } }}
        mapStyle={ESTILOS[tema]}
        interactiveLayerIds={["pozos"]}
        onMouseMove={alMover}
        onClick={alMover} // en el celular no hay "mouse": tocar un pozo muestra su detalle
        onMouseLeave={() => setHover(null)}
        // Con un dedo se scrollea la página; para mover el mapa hacen falta dos dedos
        cooperativeGestures={tactil}
        cursor={hover ? "pointer" : "grab"}
        attributionControl={{ compact: true }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        <Source id="pozos" type="geojson" data={geojson}>
          <Layer
            id="pozos"
            type="circle"
            paint={{
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 6, 2.5, 10, 5, 13, 8],
              "circle-color": ["interpolate", ["linear"], ["get", "log"], PARADAS[0], c0, PARADAS[1], c1, PARADAS[2], c2],
              "circle-stroke-width": 0.5,
              "circle-stroke-color": tema === "dark" ? "#0a0a0a" : "#f5f3ee",
            }}
          />
        </Source>
        {hover && (
          <Popup longitude={hover.lon} latitude={hover.lat} closeButton={false} offset={10} anchor="bottom">
            <p className="tabular text-fg">{hover.pozo.sigla}</p>
            <p className="text-muted">
              {hover.pozo.grupo} · {hover.pozo.area}
            </p>
            <p className="text-muted">{hover.pozo.tipopozo}</p>
            <p className="mt-1">
              Petróleo acumulado: <span className="tabular">{num(hover.pozo.pet_acum_kbbl)} mil bbl</span>
            </p>
            <p>
              Gas acumulado: <span className="tabular">{num(hover.pozo.gas_acum_mm3)} mil m³</span>
            </p>
            <p className="text-muted">Empezó a producir: {hover.pozo.primer_mes ?? "sin producción"}</p>
          </Popup>
        )}
      </Map>

      {/* Leyenda de colores */}
      <div className="pointer-events-none absolute bottom-10 left-3 border sm:bottom-3 border-border bg-bg/90 px-3 py-2 text-[11px] text-muted">
        <p className="rotulo mb-1.5">Petróleo acumulado por pozo</p>
        <div className="h-1.5 w-52" style={{ background: `linear-gradient(to right, ${c0}, ${c1} ${MEDIO}, ${c2})` }} />
        <div className="relative mt-0.5 h-4 w-52 tabular">
          <span className="absolute left-0">1 mil bbl</span>
          <span className="absolute -translate-x-1/2" style={{ left: MEDIO }}>100 mil</span>
          <span className="absolute right-0">+2 mill.</span>
        </div>
      </div>
    </div>
  );
}
