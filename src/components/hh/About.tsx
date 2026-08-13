import { Badge } from "./primitives";

export function About() {
  return (
    <section id="about" className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <Badge tone="tropic">03 / ABOUT</Badge>
      <h2 className="mt-5 max-w-3xl font-display text-4xl font-bold sm:text-6xl">
        YOUR FACE. YOUR STACK. <span className="text-goa">YOUR GOA.</span>
      </h2>
      <p className="mt-5 max-w-xl text-muted-foreground">
        HH Goa 2026 is where builders, hackers, creators and curious minds come together. Create your
        builder identity and take it with you.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          ["BUILD", "Create your identity."],
          ["SHIP", "Generate your graphic instantly."],
          ["SHARE", "Take it to X with #FrameInGoa."],
        ].map(([t, d], i) => (
          <div
            key={t}
            className="surface-glass grain rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="label-mono text-lime">0{i + 1}</span>
            <h3 className="mt-4 font-display text-2xl font-bold">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}