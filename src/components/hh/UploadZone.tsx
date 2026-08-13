import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Btn } from "./primitives";

export function UploadZone({
  onFile,
  hasPhoto,
  previewUrl,
  busy,
}: {
  onFile: (f: File) => void;
  hasPhoto: boolean;
  previewUrl: string | null;
  busy: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        className={cn(
          "relative rounded-2xl border border-dashed p-5 text-center transition-all duration-200",
          over ? "border-lime bg-lime/10 scale-[1.01]" : "border-border bg-secondary/30",
        )}
      >
        {hasPhoto && previewUrl ? (
          <div className="flex items-center gap-4 text-left">
            <img
              src={previewUrl}
              alt="Your uploaded photo"
              className="h-16 w-16 rounded-xl border border-border object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="label-mono text-tropic">PHOTO LOADED</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Adjust the crop below, or swap it out.
              </p>
            </div>
            <Btn variant="outline" onClick={() => input.current?.click()} disabled={busy}>
              Swap
            </Btn>
          </div>
        ) : (
          <>
            <p className="font-display text-lg font-bold sm:text-xl">DROP YOUR PHOTO HERE</p>
            <p className="label-mono mt-2 text-muted-foreground">
              JPG, PNG or HEIC • We&apos;ll handle the crop
            </p>
            <Btn className="mt-4" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? "Reading photo…" : "Choose Photo"}
            </Btn>
          </>
        )}
        <input
          ref={input}
          type="file"
          accept="image/*,.heic,.heif"
          className="sr-only"
          aria-label="Upload your photo"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Your photo stays in your browser while creating your frame.
      </p>
    </div>
  );
}