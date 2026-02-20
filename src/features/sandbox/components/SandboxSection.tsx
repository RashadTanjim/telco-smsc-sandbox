import type { FormEvent } from "react";
import { useMemo } from "react";
import { apiTemplates } from "../data/catalog";
import { useMockApiSandbox } from "../hooks/useMockApiSandbox";
import { groupBy } from "../../../shared/utils/groupBy";
import { SandboxRequestPanel } from "./SandboxRequestPanel";
import { SandboxResponsePanel } from "./SandboxResponsePanel";

export const SandboxSection = () => {
  const groupedTemplates = useMemo(() => groupBy(apiTemplates, (template) => template.provider), []);

  const {
    selectedTemplate,
    selectedTemplateId,
    endpoint,
    headersInput,
    payloadInput,
    statusLine,
    responseOutput,
    errorLine,
    isSubmitting,
    setEndpoint,
    setHeadersInput,
    setPayloadInput,
    onTemplateChange,
    submit,
    resetCurrentTemplate,
  } = useMockApiSandbox();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  return (
    <section className="sandbox" id="sandbox">
      <div className="section-head">
        <p className="eyebrow">Interactive</p>
        <h2>Mock API Sandbox</h2>
      </div>

      <div className="sandbox-grid">
        <SandboxRequestPanel
          selectedTemplateId={selectedTemplateId}
          groupedTemplates={groupedTemplates}
          selectedTemplate={selectedTemplate}
          endpoint={endpoint}
          headersInput={headersInput}
          payloadInput={payloadInput}
          isSubmitting={isSubmitting}
          onTemplateChange={onTemplateChange}
          onEndpointChange={setEndpoint}
          onHeadersChange={setHeadersInput}
          onPayloadChange={setPayloadInput}
          onSubmit={onSubmit}
          onReset={resetCurrentTemplate}
        />

        <SandboxResponsePanel
          statusLine={statusLine}
          errorLine={errorLine}
          responseOutput={responseOutput}
        />
      </div>
    </section>
  );
};
