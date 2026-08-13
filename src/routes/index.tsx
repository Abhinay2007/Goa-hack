import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { Nav } from "@/components/hh/Nav";
import { Hero, scrollToId } from "@/components/hh/Hero";
import { Studio } from "@/components/hh/Studio";
import { About } from "@/components/hh/About";
import { Footer } from "@/components/hh/Footer";

const TITLE = "HH Goa 2026 — Frame & Builder ID Generator";
const DESC =
  "Turn your photo into your HH Goa 2026 builder identity. Generate a PFP frame or builder ID card in seconds, download the PNG and share it with #FrameInGoa.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-screen pb-24 lg:pb-0">
      <Nav onCreate={() => scrollToId("studio")} />
      <Hero onCreate={() => scrollToId("studio")} />
      <Studio />
      <About />
      <Footer />
      <Toaster />
    </main>
  );
}
