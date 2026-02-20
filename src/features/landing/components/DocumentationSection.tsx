const docs = [
  {
    title: "Sandbox API Reference",
    description: "Mock endpoint contract and payload examples by operator.",
    path: "docs/sandbox/api-reference.md",
  },
  {
    title: "Architecture",
    description: "Project module boundaries, runtime flow, and deployment layout.",
    path: "docs/sandbox/architecture.md",
  },
  {
    title: "Runbook",
    description: "Local development, CI, and Netlify deployment steps.",
    path: "docs/sandbox/runbook.md",
  },
];

export const DocumentationSection = () => {
  return (
    <section id="documentation">
      <div className="section-head">
        <p className="eyebrow">Documentation</p>
        <h2>Sandbox Reference Pack</h2>
      </div>
      <div className="route-grid">
        {docs.map((doc) => (
          <article key={doc.path} className="route-card">
            <p className="route-method">DOC</p>
            <h3>{doc.title}</h3>
            <p className="provider-meta">{doc.description}</p>
            <code>{doc.path}</code>
          </article>
        ))}
      </div>
    </section>
  );
};
