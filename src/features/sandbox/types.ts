export type HttpMethod = "GET" | "POST";

export interface ApiTemplate {
  id: string;
  provider: string;
  name: string;
  method: HttpMethod;
  endpoint: string;
  description: string;
  headers: Record<string, string>;
  payload?: Record<string, unknown>;
}

export interface ProviderSummary {
  provider: string;
  docFile: string;
  baseEndpoint: string;
  authStyle: string;
  supportedOperations: string[];
}

export interface RequestExecutionResult {
  statusLine: string;
  responseOutput: string;
}

export interface SandboxInitialState {
  selectedTemplateId: string;
  endpoint: string;
  headersInput: string;
  payloadInput: string;
  statusLine: string;
  responseOutput: string;
}
