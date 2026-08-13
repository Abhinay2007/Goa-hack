import { Badge } from "./primitives";

export function Nav({ onCreate }: { onCreate: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="surface-glass flex items-center gap-2 rounded-full px-3 py-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary font-display text-[11px] font-bold text-primary-foreground">
            HH
          </span>
          <span className="label-mono text-foreground">GOA 2026</span>
        </div>

        <nav className="surface-glass hidden items-center gap-1 rounded-full px-2 py-2 md:flex">
          {[
            ["Create", "studio"],
            ["Formats", "formats"],
            ["About", "about"],
          ].map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className="label-mono rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Badge tone="lime" className="hidden sm:inline-flex">
            #FrameInGoa
          </Badge>
          <button
            onClick={onCreate}
            className="label-mono rounded-full bg-primary px-4 py-2.5 text-primary-foreground transition-transform active:scale-95 md:hidden"
          >
            Create
          </button>
        </div>
      </div>
    </header>
  );
}