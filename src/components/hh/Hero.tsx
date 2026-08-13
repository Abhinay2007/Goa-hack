import { useEffect, useRef } from "react";
import { drawGraphic } from "@/lib/graphic";
import { Badge, Btn } from "./primitives";

function MiniGraphic({
  format,
  style,
  className,
}: {
  format: "pfp" | "id";
  style: "signal" | "grid" | "night";
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const paint = () =>
      drawGraphic(c, {
        format,
        style,
        image: null,
        transform: { zoom: 1, x: 0, y: 0 },
        name: "Your Name",
        role: "Full Stack Developer",
        title: "THE LAST-MINUTE SHIPPER",
        serial: "GOA-26-XK4821",
      });
    paint();
    void document.fonts?.ready.then(paint);
  }, [format, style]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ width: "100%", height: "auto", display: "block" }}
    />
  );
}

export function Hero({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="grain relative overflow-hidden pt-28 pb-10 sm:pt-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--gradient-veil)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-32 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
        style={{ background: "var(--gradient-goa)" }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="tropic">HH GOA 2026</Badge>
          <Badge tone="lime">#FrameInGoa</Badge>
        </div>

        <h1 className="mt-6 font-display text-[15vw] leading-[0.86] font-bold sm:text-7xl lg:text-[104px]">
          BUILD YOUR
          <br />
          <span className="text-goa">IDENTITY.</span>
        </h1>

        <p className="mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
          Turn your photo into your HH Goa 2026 builder identity.
          <span className="block text-foreground/80">Frame it. Ship it. Take it to Goa.</span>
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Btn size="lg" onClick={onCreate} className="shine">
            CREATE MY FRAME →
          </Btn>
          <Btn size="lg" variant="outline" onClick={() => scrollToId("formats")}>
            Explore Formats
          </Btn>
        </div>
        <p className="label-mono mt-4 text-muted-foreground">No login. No signup. Just build.</p>

        {/* live composition preview */}
        <div className="relative mt-12 sm:mt-16">
          <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-[minmax(0,42%)_minmax(0,58%)]">
            <div
              className="float-soft overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-lift)]"
              style={{ ["--tilt" as string]: "-2.5deg" }}
            >
              <MiniGraphic format="pfp" style="signal" />
            </div>
            <div
              className="float-soft overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-lift)]"
              style={{ ["--tilt" as string]: "1.5deg", animationDelay: "-2.4s" }}
            >
              <MiniGraphic format="id" style="grid" />
            </div>
          </div>

          <div className="surface-glass label-mono absolute -top-3 left-3 rounded-full px-3 py-1.5 text-lime sm:left-auto sm:-top-5 sm:right-6">
            1080 × 1080 PNG
          </div>
          <div className="surface-glass label-mono absolute -bottom-4 left-4 hidden rounded-full px-3 py-1.5 text-tropic sm:block">
            RENDERED IN YOUR BROWSER
          </div>
        </div>
      </div>

      <div className="mt-16 overflow-hidden border-y border-border py-3">
        <div className="marquee-x flex w-max gap-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="label-mono flex gap-8 text-muted-foreground">
              {[
                "BUILD",
                "SHIP",
                "SHARE",
                "#FrameInGoa",
                "15.2993° N / 74.1240° E",
                "HH GOA 2026",
                "BUILDERS ONLY",
              ].map((t) => (
                <span key={t} className="flex items-center gap-8">
                  {t}
                  <span className="text-lime">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}