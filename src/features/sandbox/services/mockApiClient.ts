import type { ApiTemplate, RequestExecutionResult } from "../types";
import { formatMaybeJson, hasHeader, parseHeadersInput, parsePayloadInput } from "../utils/json";
import { simulateLocalMockResponse } from "./localMockSimulator";

const buildDirectFunctionUrl = (endpoint: string): string => {
  const baseOrigin =
    typeof window !== "undefined" && typeof window.location?.origin === "string"
      ? window.location.origin
      : "http://local-sandbox";

  try {
    const parsed = new URL(endpoint, baseOrigin);
    if (!parsed.pathname.toLowerCase().startsWith("/api/")) {
      return endpoint;
    }

    const route = parsed.pathname.replace(/^\/api\//i, "");
    const functionUrl = new URL("/.netlify/functions/mock-api", parsed.origin);
    functionUrl.searchParams.set("route", route);

    for (const [key, value] of parsed.searchParams.entries()) {
      if (key.toLowerCase() === "route") {
        continue;
      }
      functionUrl.searchParams.append(key, value);
    }

    if (parsed.origin === baseOrigin && endpoint.startsWith("/")) {
      return `${functionUrl.pathname}${functionUrl.search}`;
    }

    return functionUrl.toString();
  } catch {
    return endpoint;
  }
};

export const executeTemplateRequest = async (
  template: ApiTemplate,
  endpoint: string,
  headersInput: string,
  payloadInput: string,
): Promise<RequestExecutionResult> => {
  const headers = parseHeadersInput(headersInput);
  const payloadValue = template.method === "POST" ? parsePayloadInput(payloadInput) : {};
  const requestUrl = buildDirectFunctionUrl(endpoint);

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
    const response = await fetch(requestUrl, requestInit);
    const responseText = await response.text();

    const contentType = response.headers.get("content-type") ?? "";
    const looksHtml = contentType.includes("text/html") || responseText.trimStart().startsWith("<");
    const looksLikeRouteMappingError = (() => {
      const normalized = responseText.trim();
      if (!normalized.startsWith("{")) {
        return false;
      }

      try {
        const parsed = JSON.parse(normalized) as { error?: unknown };
        return parsed.error === "Missing route query parameter";
      } catch {
        return false;
      }
    })();

    if (response.status === 404 || looksHtml || looksLikeRouteMappingError) {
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
