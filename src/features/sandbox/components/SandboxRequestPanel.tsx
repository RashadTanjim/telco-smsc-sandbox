import type { FormEvent } from "react";
import type { ApiTemplate } from "../types";

interface SandboxRequestPanelProps {
  selectedTemplateId: string;
  groupedTemplates: Record<string, ApiTemplate[]>;
  selectedTemplate: ApiTemplate;
  endpoint: string;
  headersInput: string;
  payloadInput: string;
  isSubmitting: boolean;
  onTemplateChange: (templateId: string) => void;
  onEndpointChange: (endpoint: string) => void;
  onHeadersChange: (headers: string) => void;
  onPayloadChange: (payload: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
}

export const SandboxRequestPanel = ({
  selectedTemplateId,
  groupedTemplates,
  selectedTemplate,
  endpoint,
  headersInput,
  payloadInput,
  isSubmitting,
  onTemplateChange,
  onEndpointChange,
  onHeadersChange,
  onPayloadChange,
  onSubmit,
  onReset,
}: SandboxRequestPanelProps) => {
  return (
    <form className="panel request-panel" onSubmit={onSubmit}>
      <label htmlFor="template-select">Request Template</label>
      <select
        id="template-select"
        value={selectedTemplateId}
        onChange={(event) => onTemplateChange(event.target.value)}
      >
        {Object.entries(groupedTemplates).map(([provider, templates]) => (
          <optgroup label={provider} key={provider}>
            {templates.map((template) => (
              <option value={template.id} key={template.id}>
                {template.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <p className="template-note">{selectedTemplate.description}</p>

      <label htmlFor="method-input">Method</label>
      <input id="method-input" value={selectedTemplate.method} disabled />

      <label htmlFor="endpoint-input">Endpoint</label>
      <input id="endpoint-input" value={endpoint} onChange={(event) => onEndpointChange(event.target.value)} />

      <label htmlFor="headers-input">Headers (JSON)</label>
      <textarea
        id="headers-input"
        value={headersInput}
        onChange={(event) => onHeadersChange(event.target.value)}
        rows={6}
      />

      <label htmlFor="payload-input">Body (JSON for POST)</label>
      <textarea
        id="payload-input"
        value={payloadInput}
        onChange={(event) => onPayloadChange(event.target.value)}
        rows={12}
        disabled={selectedTemplate.method !== "POST"}
      />

      <div className="request-actions">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send Mock Request"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onReset} disabled={isSubmitting}>
          Reset Template
        </button>
      </div>
    </form>
  );
};
