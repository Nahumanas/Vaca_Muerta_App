// Título de cada página (serif editorial), con bajada y algo opcional a la derecha.
export function PageHeader({
  titulo,
  bajada,
  derecha,
}: {
  titulo: string;
  bajada?: React.ReactNode;
  derecha?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pt-5 pb-4 sm:pt-6 sm:pb-5">
      <div className="max-w-3xl">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-fg sm:text-4xl">{titulo}</h1>
        {bajada && <p className="mt-1.5 text-sm leading-relaxed text-muted">{bajada}</p>}
      </div>
      {derecha}
    </header>
  );
}
