import { Btn } from "./primitives";

export function BuilderForm({
  name,
  role,
  title,
  onName,
  onRole,
  onTitle,
  onGenerateTitle,
  nameError,
}: {
  name: string;
  role: string;
  title: string;
  onName: (v: string) => void;
  onRole: (v: string) => void;
  onTitle: (v: string) => void;
  onGenerateTitle: () => void;
  nameError: boolean;
}) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="hh-name" className="label-mono text-muted-foreground">
          Name
        </label>
        <input
          id="hh-name"
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder="Your name"
          autoComplete="name"
          aria-invalid={nameError}
          className="mt-2 w-full rounded-xl border border-input bg-secondary/40 px-4 py-3.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-lime focus:outline-none aria-[invalid=true]:border-destructive"
        />
        {nameError && (
          <p className="mt-2 text-xs text-destructive">Add your name so the badge reads right.</p>
        )}
      </div>

      <div>
        <label htmlFor="hh-role" className="label-mono text-muted-foreground">
          Stack / Role
        </label>
        <input
          id="hh-role"
          value={role}
          onChange={(e) => onRole(e.target.value)}
          placeholder="e.g. Full Stack Developer"
          className="mt-2 w-full rounded-xl border border-input bg-secondary/40 px-4 py-3.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-lime focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="hh-title" className="label-mono text-muted-foreground">
          Builder title <span className="text-foreground/40">(optional)</span>
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="hh-title"
            value={title}
            onChange={(e) => onTitle(e.target.value)}
            placeholder="THE STACK WIZARD"
            className="min-w-0 flex-1 rounded-xl border border-input bg-secondary/40 px-4 py-3.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-lime focus:outline-none"
          />
          <Btn variant="outline" onClick={onGenerateTitle} className="shrink-0">
            Generate My Title ✦
          </Btn>
        </div>
      </div>
    </div>
  );
}