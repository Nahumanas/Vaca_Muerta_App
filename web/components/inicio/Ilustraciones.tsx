// Ilustraciones simples en SVG. Usan las variables de color de la web: cambian solas con el tema.
// (No son fotos: si querés fotos reales, ponelas en web/public/fotos y reemplazá estos componentes.)

// Barras que suben mes a mes, con una línea de tendencia. Va en la portada.
export function IlustracionBarras({ className }: { className?: string }) {
  const alturas = [18, 22, 20, 26, 30, 28, 36, 42, 40, 50, 58, 56, 68, 80, 78, 94, 108, 118, 134, 150, 172, 196, 222, 250];
  return (
    <svg viewBox="0 0 600 340" className={className} role="img" aria-label="Barras de producción que crecen mes a mes">
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="0" x2="600" y1={60 + i * 70} y2={60 + i * 70} stroke="var(--grid)" strokeDasharray="2 5" />
      ))}
      {alturas.map((h, i) => (
        <rect key={i} x={12 + i * 24} y={320 - h} width="14" height={h} fill={i > 19 ? "var(--empresa)" : "var(--oil)"} opacity={0.35 + i * 0.027} />
      ))}
      <polyline
        points={alturas.map((h, i) => `${19 + i * 24},${320 - h - 14}`).join(" ")}
        fill="none"
        stroke="var(--fg)"
        strokeWidth="1.25"
        opacity="0.55"
      />
      <line x1="0" x2="600" y1="320" y2="320" stroke="var(--border)" />
    </svg>
  );
}

// Corte del subsuelo: pozo vertical, rama horizontal dentro de la formación y etapas de fractura.
export function IlustracionPozo({ className }: { className?: string }) {
  const etapas = Array.from({ length: 11 }, (_, i) => 250 + i * 28);
  return (
    <svg viewBox="0 0 600 340" className={className} role="img" aria-label="Corte del subsuelo con un pozo horizontal y etapas de fractura">
      {/* estratos */}
      <rect x="0" y="60" width="600" height="60" fill="var(--panel-2)" />
      <rect x="0" y="120" width="600" height="70" fill="var(--grid)" />
      <rect x="0" y="190" width="600" height="46" fill="var(--oil)" opacity="0.28" />
      <rect x="0" y="236" width="600" height="104" fill="var(--panel-2)" />
      <line x1="0" x2="600" y1="60" y2="60" stroke="var(--dim)" />
      {/* torre / balancín */}
      <g stroke="var(--fg)" strokeWidth="2" fill="none" opacity="0.8">
        <path d="M120 60 L132 28 L144 60" />
        <line x1="100" y1="34" x2="160" y2="26" />
        <path d="M160 26 q10 2 8 14" />
      </g>
      {/* pozo */}
      <path d="M132 60 V190 Q132 213 160 213 H560" fill="none" stroke="var(--fg)" strokeWidth="2.5" />
      {/* fracturas */}
      {etapas.map((x) => (
        <g key={x} stroke="var(--empresa)" strokeWidth="1.5">
          <line x1={x} y1="213" x2={x} y2="196" />
          <line x1={x} y1="213" x2={x} y2="230" />
        </g>
      ))}
      <g fontFamily="var(--font-mono)" fontSize="11" fill="var(--muted)">
        <text x="190" y="52">SUPERFICIE</text>
        <text x="14" y="258" fill="var(--oil)">VACA MUERTA</text>
        <text x="372" y="182" fill="var(--empresa)">ETAPAS DE FRACTURA</text>
        <text x="372" y="256" fill="var(--fg)">RAMA HORIZONTAL</text>
      </g>
    </svg>
  );
}

// Puntitos agrupados: recuerdan al mapa de pozos.
export function IlustracionPuntos({ className }: { className?: string }) {
  const puntos: [number, number][] = [];
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 160; i++) {
    const cx = [150, 300, 430][i % 3];
    const cy = [120, 170, 110][i % 3];
    puntos.push([cx + (azar() - 0.5) * 190, cy + (azar() - 0.5) * 110]);
  }
  return (
    <svg viewBox="0 0 600 280" className={className} role="img" aria-label="Pozos distribuidos en el mapa">
      {puntos.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 9 === 0 ? 3.5 : 2} fill={i % 9 === 0 ? "var(--empresa)" : "var(--oil)"} opacity={0.75} />
      ))}
    </svg>
  );
}
