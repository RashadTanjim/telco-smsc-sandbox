import "./styles/app.css";
import { DocumentationSection } from "../features/landing/components/DocumentationSection";
import { HeroSection } from "../features/landing/components/HeroSection";
import { ProviderCoverageSection } from "../features/landing/components/ProviderCoverageSection";
import { RouteMapSection } from "../features/sandbox/components/RouteMapSection";
import { SandboxSection } from "../features/sandbox/components/SandboxSection";
import { apiTemplates, providerSummaries } from "../features/sandbox/data/catalog";

export const App = () => {
  return (
    <div className="page-root">
      <HeroSection />
      <ProviderCoverageSection providers={providerSummaries} />
      <SandboxSection />
      <RouteMapSection templates={apiTemplates} />
      <DocumentationSection />
    </div>
  );
};
