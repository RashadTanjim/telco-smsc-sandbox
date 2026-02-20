import { useMemo, useState } from "react";
import { IDLE_STATUS, INITIAL_RESPONSE } from "../constants";
import { apiTemplates } from "../data/catalog";
import { executeTemplateRequest } from "../services/mockApiClient";
import type { ApiTemplate, SandboxInitialState } from "../types";
import { toTextBlock } from "../utils/json";

const ensureTemplate = (templateId: string): ApiTemplate => {
  return apiTemplates.find((template) => template.id === templateId) ?? apiTemplates[0];
};

const toInitialState = (template: ApiTemplate): SandboxInitialState => ({
  selectedTemplateId: template.id,
  endpoint: template.endpoint,
  headersInput: toTextBlock(template.headers),
  payloadInput: toTextBlock(template.payload),
  statusLine: IDLE_STATUS,
  responseOutput: INITIAL_RESPONSE,
});

export const useMockApiSandbox = () => {
  const initialTemplate = apiTemplates[0];
  const [state, setState] = useState<SandboxInitialState>(() => toInitialState(initialTemplate));
  const [errorLine, setErrorLine] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedTemplate = useMemo(
    () => ensureTemplate(state.selectedTemplateId),
    [state.selectedTemplateId],
  );

  const resetByTemplate = (template: ApiTemplate) => {
    setState(toInitialState(template));
    setErrorLine("");
  };

  const onTemplateChange = (nextTemplateId: string) => {
    const template = ensureTemplate(nextTemplateId);
    resetByTemplate(template);
  };

  const submit = async () => {
    setErrorLine("");
    setIsSubmitting(true);
    setState((previous) => ({ ...previous, statusLine: "Sending request..." }));

    try {
      const result = await executeTemplateRequest(
        selectedTemplate,
        state.endpoint,
        state.headersInput,
        state.payloadInput,
      );

      setState((previous) => ({
        ...previous,
        statusLine: result.statusLine,
        responseOutput: result.responseOutput,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown request error";
      setErrorLine(message);
      setState((previous) => ({
        ...previous,
        statusLine: "Request failed",
        responseOutput: JSON.stringify({ error: message }, null, 2),
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    selectedTemplate,
    selectedTemplateId: state.selectedTemplateId,
    endpoint: state.endpoint,
    headersInput: state.headersInput,
    payloadInput: state.payloadInput,
    statusLine: state.statusLine,
    responseOutput: state.responseOutput,
    errorLine,
    isSubmitting,
    setEndpoint: (endpoint: string) => setState((previous) => ({ ...previous, endpoint })),
    setHeadersInput: (headersInput: string) =>
      setState((previous) => ({ ...previous, headersInput })),
    setPayloadInput: (payloadInput: string) =>
      setState((previous) => ({ ...previous, payloadInput })),
    onTemplateChange,
    submit,
    resetCurrentTemplate: () => resetByTemplate(selectedTemplate),
  };
};
