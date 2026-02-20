import type { ApiTemplate, RequestExecutionResult } from "../types";
import { formatMaybeJson, hasHeader, parseHeadersInput, parsePayloadInput } from "../utils/json";
import { simulateLocalMockResponse } from "./localMockSimulator";

export const executeTemplateRequest = async (
  template: ApiTemplate,
  endpoint: string,
  headersInput: string,
  payloadInput: string,
): Promise<RequestExecutionResult> => {
  const headers = parseHeadersInput(headersInput);
  const payloadValue = template.method === "POST" ? parsePayloadInput(payloadInput) : {};

  const requestInit: RequestInit = {
    method: template.method,
    headers,
  };

  if (template.method === "POST") {
    if (!hasHeader(headers, "content-type")) {
      headers["Content-Type"] = "application/json";
    }

    requestInit.body = JSON.stringify(payloadValue);
  }

  try {
    const response = await fetch(endpoint, requestInit);
    const responseText = await response.text();

    const contentType = response.headers.get("content-type") ?? "";
    const looksHtml = contentType.includes("text/html") || responseText.trimStart().startsWith("<");
    if (response.status === 404 || looksHtml) {
      return simulateLocalMockResponse(template, endpoint, headers, payloadValue);
    }

    return {
      statusLine: `${response.status} ${response.statusText}`,
      responseOutput: formatMaybeJson(responseText),
    };
  } catch {
    return simulateLocalMockResponse(template, endpoint, headers, payloadValue);
  }
};
