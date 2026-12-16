"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import "../sections/hero-and-navigation/style.css";
import "../sections/customer-proof/style.css";
import "../sections/gtm-engineering-use-cases/style.css";
import "../sections/build-prompt/style.css";
import "../sections/data-marketplace/style.css";
import "../sections/business-agents/style.css";
import "../sections/visual-orchestration/style.css";
import "../sections/play-activation/style.css";
import "../sections/rep-productivity/style.css";
import "../sections/customer-stories/style.css";
import "../sections/gtm-learning-and-resources/style.css";
import "../sections/footer/style.css";

const HeroAndNavigation = dynamic(
  () => import("../sections/hero-and-navigation/App.jsx"),
  { ssr: false }
);
const CustomerProof = dynamic(
  () => import("../sections/customer-proof/App.jsx"),
  { ssr: false }
);
const GtmEngineeringUseCases = dynamic(
  () => import("../sections/gtm-engineering-use-cases/App.jsx"),
  { ssr: false }
);
const BuildPrompt = dynamic(
  () => import("../sections/build-prompt/App.jsx"),
  { ssr: false }
);
const DataMarketplace = dynamic(
  () => import("../sections/data-marketplace/App.jsx"),
  { ssr: false }
);
const BusinessAgents = dynamic(
  () => import("../sections/business-agents/App.jsx"),
  { ssr: false }
);
const VisualOrchestration = dynamic(
  () => import("../sections/visual-orchestration/App.jsx"),
  { ssr: false }
);
const PlayActivation = dynamic(
  () => import("../sections/play-activation/App.jsx"),
  { ssr: false }
);
const RepProductivity = dynamic(
  () => import("../sections/rep-productivity/App.jsx"),
  { ssr: false }
);
const CustomerStories = dynamic(
  () => import("../sections/customer-stories/App.jsx"),
  { ssr: false }
);
const GtmLearningAndResources = dynamic(
  () => import("../sections/gtm-learning-and-resources/App.jsx"),
  { ssr: false }
);
const Footer = dynamic(
  () => import("../sections/footer/App.jsx"),
  { ssr: false }
);

export function ClayShowcasePage() {
  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        color: "#000000",
        colorScheme: "light",
        minHeight: "100vh",
      }}
    >
      <div className="hero-and-navigation-root">
        <HeroAndNavigation />
      </div>
      <div className="customer-proof-root">
        <CustomerProof />
      </div>
      <div className="gtm-engineering-use-cases-root">
        <GtmEngineeringUseCases />
      </div>
      <div className="build-prompt-root">
        <BuildPrompt />
      </div>
      <div className="data-marketplace-root">
        <DataMarketplace />
      </div>
      <div className="business-agents-root">
        <BusinessAgents />
      </div>
      <div className="visual-orchestration-root">
        <VisualOrchestration />
      </div>
      <div className="play-activation-root">
        <PlayActivation />
      </div>
      <div className="rep-productivity-root">
        <RepProductivity />
      </div>
      <div className="customer-stories-root">
        <CustomerStories />
      </div>
      <div className="gtm-learning-and-resources-root">
        <GtmLearningAndResources />
      </div>
      <div className="footer-root">
        <Footer />
      </div>

      {/* Portal Quick-Switch Dock */}
      <nav
        aria-label="Portal Navigation"
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-black/15 bg-white/95 p-1.5 text-xs font-medium text-neutral-900 shadow-lg backdrop-blur"
      >
        <Link
          href="/frontier"
          className="rounded-full px-3 py-1.5 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-black"
        >
          Frontier
        </Link>
        <Link
          href="/terminal"
          className="inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-1.5 text-white transition-colors hover:bg-neutral-800"
        >
          <span>Open Terminal</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </nav>
    </div>
  );
}

export default ClayShowcasePage;
