import type { ProviderSummary } from "../../sandbox/types";

interface ProviderCoverageSectionProps {
  providers: ProviderSummary[];
}

export const ProviderCoverageSection = ({ providers }: ProviderCoverageSectionProps) => {
  return (
    <section className="providers" id="providers">
      <div className="section-head">
        <p className="eyebrow">Coverage</p>
        <h2>APIs Read From Telco Docs</h2>
      </div>
      <div className="provider-grid">
        {providers.map((provider) => (
          <article key={provider.provider} className="provider-card">
            <h3>{provider.provider}</h3>
            <p className="provider-meta">Spec: {provider.docFile}</p>
            <p className="provider-meta">Base route: {provider.baseEndpoint}</p>
            <p className="provider-meta">Auth: {provider.authStyle}</p>
            <ul>
              {provider.supportedOperations.map((operation) => (
                <li key={operation}>{operation}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};
