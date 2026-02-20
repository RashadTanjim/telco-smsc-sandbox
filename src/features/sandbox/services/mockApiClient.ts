import type { ApiTemplate, RequestExecutionResult } from "../types";
import { formatMaybeJson, hasHeader, parseHeadersInput, parsePayloadInput } from "../utils/json";

export const executeTemplateRequest = async (
  template: ApiTemplate,
  endpoint: string,
  headersInput: string,
  payloadInput: string,
): Promise<RequestExecutionResult> => {
  const headers = parseHeadersInput(headersInput);
  const requestInit: RequestInit = {
    method: template.method,
    headers,
  };

  if (template.method === "POST") {
    if (!hasHeader(headers, "content-type")) {
      headers["Content-Type"] = "application/json";
    }

    const payload = parsePayloadInput(payloadInput);
    requestInit.body = JSON.stringify(payload);
  }

  const response = await fetch(endpoint, requestInit);
  const responseText = await response.text();

  return {
    statusLine: `${response.status} ${response.statusText}`,
    responseOutput: formatMaybeJson(responseText),
  };
};
