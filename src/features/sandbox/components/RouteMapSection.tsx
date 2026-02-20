import type { ApiTemplate } from "../types";

interface RouteMapSectionProps {
  templates: ApiTemplate[];
}

export const RouteMapSection = ({ templates }: RouteMapSectionProps) => {
  return (
    <section className="api-map" id="routes">
      <div className="section-head">
        <p className="eyebrow">Routes</p>
        <h2>Mock Endpoint Map</h2>
      </div>
      <div className="route-grid">
        {templates.map((template) => (
          <article key={template.id} className="route-card">
            <p className="route-method">{template.method}</p>
            <h3>{template.name}</h3>
            <code>{template.endpoint}</code>
          </article>
        ))}
      </div>
    </section>
  );
};
