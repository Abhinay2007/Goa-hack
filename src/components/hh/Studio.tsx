import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  DIMS,
  THEME_LIST,
  canvasToPngBlob,
  drawGraphic,
  type FormatId,
  type StyleId,
  type Transform,
} from "@/lib/graphic";
import { PhotoError, loadPhoto, type LoadedPhoto } from "@/lib/photo";
import { sessionSerial, titleForSeed } from "@/lib/titles";
import { Badge, Btn, SectionLabel } from "./primitives";
import { UploadZone } from "./UploadZone";
import { BuilderForm } from "./BuilderForm";

const SHARE_TEXT =
  "Building, shipping, and causing a little chaos in Goa. 🌴⚡\n\nHH Goa 2026\n\n#FrameInGoa";

type Phase = "setup" | "generating" | "result";

export function Studio() {
  const [format, setFormat] = useState<FormatId>("pfp");
  const [style, setStyle] = useState<StyleId>("signal");
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [busy, setBusy] = useState(false);
  const [transform, setTransform] = useState<Transform>({ zoom: 1, x: 0, y: 0 });
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [title, setTitle] = useState("");
  const [nameError, setNameError] = useState(false);
  const [phase, setPhase] = useState<Phase>("setup");
  const [result, setResult] = useState<{ url: string; blob: Blob } | null>(null);

  const serial = useMemo(() => sessionSerial(), []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const input = useMemo(
    () => ({
      format,
      style,
      image: photo?.source ?? null,
      transform,
      name,
      role,
      title: title || titleForSeed(serial),
      serial,
    }),
    [format, style, photo, transform, name, role, title, serial],
  );

  // live preview — redrawn on every change, straight to canvas
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    try {
      drawGraphic(c, input);
    } catch {
      toast.error("Your browser couldn't draw the graphic. Try a different browser.");
    }
  }, [input]);

  useEffect(() => {
    void document.fonts?.ready.then(() => {
      const c = canvasRef.current;
      if (c) drawGraphic(c, input);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setBusy(true);
    try {
      const loaded = await loadPhoto(file);
      setPhoto((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return loaded;
      });
      setTransform({ zoom: 1, x: 0, y: 0 });
    } catch (e) {
      toast.error(
        e instanceof PhotoError ? e.message : "That photo couldn't be opened. Try a JPG or PNG.",
      );
    } finally {
      setBusy(false);
    }
  }, []);

  const generate = async () => {
    if (!photo) {
      toast.error("Add a photo first — it's the whole point.");
      return;
    }
    if (format === "id" && !name.trim()) {
      setNameError(true);
      toast.error("Add your name so the badge reads right.");
      return;
    }
    setNameError(false);
    setPhase("generating");
    const started = Date.now();
    try {
      const c = canvasRef.current!;
      drawGraphic(c, input);
      const blob = await canvasToPngBlob(c);
      const wait = Math.max(0, 620 - (Date.now() - started));
      await new Promise((r) => setTimeout(r, wait));
      setResult((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { url: URL.createObjectURL(blob), blob };
      });
      setPhase("result");
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
    } catch {
      setPhase("setup");
      toast.error("We couldn't export the image. Try again, or use a smaller photo.");
    }
  };

  const fileName = `hh-goa-2026-${format === "pfp" ? "pfp" : "builder-id"}-${serial.toLowerCase()}.png`;

  const download = () => {
    if (!result) return;
    try {
      const a = document.createElement("a");
      a.href = result.url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success("Saved. Attach it to your post on X ✦");
    } catch {
      toast.error("Download failed. Long-press the image and save it instead.");
    }
  };

  const shareImage = async () => {
    if (!result) return;
    const file = new File([result.blob], fileName, { type: "image/png" });
    const nav = navigator as Navigator & {
      canShare?: (d: ShareData) => boolean;
      share?: (d: ShareData) => Promise<void>;
    };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], text: SHARE_TEXT });
        return;
      } catch {
        /* user cancelled — fall through silently */
      }
    }
    toast.info("Sharing isn't supported here — download the image instead.");
  };

  const shareToX = () => {
    download();
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const canShareFiles =
    typeof navigator !== "undefined" &&
    typeof (navigator as Navigator & { canShare?: unknown }).canShare === "function";

  const dims = DIMS[format];

  const previewBlock = (
    <div className="relative">
      <div
        className={cn(
          "grain overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-lift)] transition-opacity duration-300",
          phase === "generating" && "opacity-70",
        )}
      >
        <canvas
          ref={canvasRef}
          aria-label="Live preview of your HH Goa 2026 graphic"
          role="img"
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="label-mono text-muted-foreground">
          {dims.w} × {dims.h} PNG
        </span>
        <span className="label-mono text-lime">
          {phase === "generating" ? "COMPOSING…" : "LIVE PREVIEW"}
        </span>
      </div>
      {phase === "generating" && (
        <div className="surface-glass absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-2xl px-4 py-4 text-center">
          <p className="label-mono text-lime">COMPOSING YOUR BUILDER IDENTITY…</p>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-1/3 animate-[marquee-x_0.8s_linear_infinite] bg-primary" />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section id="studio" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
      {/* FORMATS */}
      <div id="formats" className="scroll-mt-24">
        <SectionLabel n="01 / FORMAT">Pick your output</SectionLabel>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {(
            [
              {
                id: "pfp" as FormatId,
                kicker: "FORMAT A",
                title: "PFP FRAME",
                copy: "Turn your profile photo into an HH Goa 2026 identity.",
                bullets: ["Photo stays central", "Branded frame surround", "Square 1080 output"],
                cta: "Use PFP Frame",
              },
              {
                id: "id" as FormatId,
                kicker: "FORMAT B",
                title: "BUILDER ID",
                copy: "Create your official builder identity card.",
                bullets: ["Name + stack", "Generated builder title", "1350 × 1080 badge"],
                cta: "Use Builder ID",
              },
            ] as const
          ).map((f) => {
            const active = format === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setFormat(f.id);
                  setPhase("setup");
                }}
                aria-pressed={active}
                className={cn(
                  "grain group rounded-3xl border p-6 text-left transition-all duration-300",
                  active
                    ? "border-lime/60 bg-lime/[0.07] shadow-[var(--shadow-glow)]"
                    : "border-border bg-card/50 hover:-translate-y-1 hover:border-lime/40",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="label-mono text-lime">{f.kicker}</span>
                  <span
                    className={cn(
                      "label-mono rounded-full px-2.5 py-1",
                      active ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                    )}
                  >
                    {active ? "SELECTED" : "SELECT"}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.copy}</p>
                <ul className="mt-4 space-y-1.5">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-sm text-foreground/75">
                      <span className="text-tropic">✦</span>
                      {b}
                    </li>
                  ))}
                </ul>
                <span className="mt-5 inline-flex rounded-full border border-border px-4 py-2 font-display text-sm font-bold transition-colors group-hover:border-lime/50">
                  {f.cta}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* BUILDER */}
      <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* preview first on mobile */}
        <div className="order-1 lg:order-2 lg:sticky lg:top-24 lg:self-start">{previewBlock}</div>

        <div className="order-2 space-y-8 lg:order-1">
          <div>
            <SectionLabel n="02 / PHOTO">Upload</SectionLabel>
            <div className="mt-5">
              <UploadZone
                onFile={handleFile}
                hasPhoto={!!photo}
                previewUrl={photo?.previewUrl ?? null}
                busy={busy}
              />
            </div>
          </div>

          {photo && (
            <div className="rise-in surface-glass rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="label-mono text-muted-foreground">Adjust crop</span>
                <button
                  onClick={() => setTransform({ zoom: 1, x: 0, y: 0 })}
                  className="label-mono text-lime hover:underline"
                >
                  Reset
                </button>
              </div>
              <div className="mt-4 space-y-4">
                <Slider
                  label="Zoom"
                  min={1}
                  max={2.5}
                  step={0.01}
                  value={transform.zoom}
                  onChange={(v) => setTransform((t) => ({ ...t, zoom: v }))}
                />
                <Slider
                  label="Horizontal"
                  min={-0.35}
                  max={0.35}
                  step={0.005}
                  value={transform.x}
                  onChange={(v) => setTransform((t) => ({ ...t, x: v }))}
                />
                <Slider
                  label="Vertical"
                  min={-0.35}
                  max={0.35}
                  step={0.005}
                  value={transform.y}
                  onChange={(v) => setTransform((t) => ({ ...t, y: v }))}
                />
              </div>
            </div>
          )}

          {format === "id" && (
            <div className="rise-in">
              <SectionLabel n="03 / DETAILS">Builder info</SectionLabel>
              <div className="mt-5">
                <BuilderForm
                  name={name}
                  role={role}
                  title={title}
                  onName={(v) => {
                    setName(v);
                    if (v.trim()) setNameError(false);
                  }}
                  onRole={setRole}
                  onTitle={setTitle}
                  onGenerateTitle={() => setTitle(titleForSeed(serial + Math.random()))}
                  nameError={nameError}
                />
              </div>
            </div>
          )}

          <div>
            <SectionLabel n={format === "id" ? "04 / STYLE" : "03 / STYLE"}>
              Visual direction
            </SectionLabel>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {THEME_LIST.map((t) => {
                const active = style === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setStyle(t.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all duration-200",
                      active
                        ? "border-lime/60 bg-lime/[0.07]"
                        : "border-border bg-secondary/30 hover:border-lime/40",
                    )}
                  >
                    <div className="flex gap-1">
                      {t.swatch.map((c) => (
                        <span
                          key={c}
                          className="h-4 w-4 rounded-full border border-border"
                          style={{ background: c }}
                        />
                      ))}
                    </div>
                    <p className="label-mono mt-3 text-muted-foreground">{t.tag}</p>
                    <p className="mt-1 font-display font-bold">{t.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{t.blurb}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <Btn
            size="lg"
            className="shine w-full"
            onClick={generate}
            disabled={phase === "generating"}
          >
            {phase === "generating" ? "COMPOSING…" : "GENERATE MY IDENTITY ✦"}
          </Btn>
        </div>
      </div>

      {/* RESULT */}
      {phase === "result" && result && (
        <div
          ref={resultRef}
          className="rise-in mt-16 scroll-mt-24 rounded-3xl border border-lime/30 bg-lime/[0.05] p-5 sm:p-10"
        >
          <Badge tone="lime">READY.</Badge>
          <h2 className="mt-4 font-display text-4xl font-bold sm:text-6xl">
            YOU&apos;RE READY <span className="text-goa">FOR GOA.</span>
          </h2>
          <p className="mt-3 text-muted-foreground">Your builder identity is ready to share.</p>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <img
              src={result.url}
              alt={`Your HH Goa 2026 ${format === "pfp" ? "profile frame" : "builder ID card"}`}
              className="w-full rounded-2xl border border-border shadow-[var(--shadow-lift)]"
            />
            <div className="space-y-3">
              <Btn size="lg" className="w-full" onClick={download}>
                DOWNLOAD IMAGE ↓
              </Btn>
              <Btn size="lg" variant="outline" className="w-full" onClick={shareToX}>
                SHARE TO X 𝕏
              </Btn>
              {canShareFiles && (
                <Btn size="lg" variant="outline" className="w-full" onClick={shareImage}>
                  Share Image
                </Btn>
              )}
              <p className="text-xs text-muted-foreground">
                X can&apos;t attach images automatically — we download your PNG, then open X with the
                caption ready. Attach the downloaded image to your post.
              </p>
              <Btn variant="ghost" className="w-full" onClick={() => setPhase("setup")}>
                CREATE ANOTHER
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 px-4 py-3 backdrop-blur-lg lg:hidden">
        <Btn
          size="lg"
          className="shine w-full"
          onClick={generate}
          disabled={phase === "generating"}
        >
          {phase === "generating" ? "COMPOSING…" : "GENERATE MY IDENTITY ✦"}
        </Btn>
      </div>
    </section>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const id = `sl-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="label-mono text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-lime"
        style={{ accentColor: "var(--lime)" }}
      />
    </div>
  );
}