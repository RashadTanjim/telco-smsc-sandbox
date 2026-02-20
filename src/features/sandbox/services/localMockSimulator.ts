import type { ApiTemplate, RequestExecutionResult } from "../types";

const DELIVERY_STATES = ["Delivered", "UnDelivered", "Delivery Pending"];
const ROBI_STATUS_TEXT = ["Successfully transmitted", "Undelivered", "Delivery pending"];
const ATT_CARRIER = "att";
const ATT_DELIVERY_STATES = ["DELIVERED", "UNDELIVERED", "PENDING"];

const localResponse = (
  statusCode: number,
  statusText: string,
  payload: Record<string, unknown>,
): RequestExecutionResult => {
  return {
    statusLine: `${statusCode} ${statusText} (Local Mock)`,
    responseOutput: JSON.stringify(payload, null, 2),
  };
};

const nowCompact = (): string => {
  const iso = new Date().toISOString();
  return iso.replace(/\D/g, "").slice(0, 14);
};

const randomDigits = (length: number): string => {
  let value = "";
  for (let index = 0; index < length; index += 1) {
    value += Math.floor(Math.random() * 10).toString();
  }
  return value;
};

const randomFrom = <T>(items: T[], fallback: T): T => {
  if (!Array.isArray(items) || items.length === 0) {
    return fallback;
  }

  const index = Math.floor(Math.random() * items.length);
  return items[index] ?? fallback;
};

const toObject = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
};

const asString = (value: unknown): string => {
  return typeof value === "string" ? value.trim() : "";
};

const asArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const asPipeArray = (value: unknown): string[] => {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
};

const getHeader = (headers: Record<string, string>, key: string): string => {
  const entry = Object.entries(headers).find(([name]) => name.toLowerCase() === key.toLowerCase());
  return entry ? entry[1] : "";
};

const bearerToken = (headers: Record<string, string>): string => {
  const auth = getHeader(headers, "authorization");
  const prefix = "bearer ";
  if (!auth.toLowerCase().startsWith(prefix)) {
    return "";
  }

  return auth.slice(prefix.length).trim();
};

const unauthorized = (): RequestExecutionResult => {
  return localResponse(401, "Unauthorized", {
    error: "Unauthorized",
    message: "Token has expired",
  });
};

const parseEndpoint = (endpoint: string): URL => {
  return new URL(endpoint, "http://local-sandbox");
};

const gpResponse = (
  code: string,
  description: string,
  fields: Record<string, unknown>,
): Record<string, unknown> => ({
  statusInfo: {
    statusCode: code,
    errordescription: description,
    ...fields,
  },
});

const banglalinkResponse = (
  code: string,
  description: string,
  fields: Record<string, unknown>,
): Record<string, unknown> => ({
  statusInfo: {
    statusCode: code,
    errordescription: description,
    ...fields,
  },
});

const handleGp = (payload: Record<string, unknown>): RequestExecutionResult => {
  const apicode = asString(payload.apicode);
  const clienttransid = asString(payload.clienttransid) || randomDigits(25);

  if (!asString(payload.username) || !asString(payload.password) || !apicode) {
    return localResponse(400, "Bad Request", gpResponse("1004", "Invalid Request", { clienttransid }));
  }

  if (apicode === "2") {
    const cli = asString(payload.cli) || "GP-CLI";
    return localResponse(
      200,
      "OK",
      gpResponse("1000", "Success", {
        clienttransid,
        cli,
        isAvailable: String(cli.toUpperCase() !== "INVALIDCLI"),
      }),
    );
  }

  if (apicode === "3") {
    return localResponse(
      200,
      "OK",
      gpResponse("1000", "Success", {
        clienttransid,
        availablebalance: String(500000 + Math.floor(Math.random() * 4000000)),
      }),
    );
  }

  if (apicode === "4") {
    const msisdn = asArray(payload.msisdn);
    const deliverystatus = (msisdn.length > 0 ? msisdn : ["01711000000"]).map(
      (number, index) => `${number}-${DELIVERY_STATES[index % DELIVERY_STATES.length]}`,
    );

    return localResponse(
      200,
      "OK",
      gpResponse("1000", "Success", {
        clienttransid,
        deliverystatus,
      }),
    );
  }

  if (["1", "5", "6"].includes(apicode)) {
    return localResponse(
      200,
      "OK",
      gpResponse("1000", "Success", {
        clienttransid,
        serverReferenceCode: `GP${nowCompact()}-${asString(payload.bill_msisdn) || "01310000000"}-${randomDigits(25)}`,
      }),
    );
  }

  return localResponse(400, "Bad Request", gpResponse("1004", "Invalid Request", { clienttransid }));
};

const handleBanglalink = (payload: Record<string, unknown>): RequestExecutionResult => {
  const apicode = asString(payload.apicode);
  const clienttransid = asString(payload.clienttransid) || randomDigits(14);

  if (!asString(payload.username) || !asString(payload.password) || !apicode) {
    return localResponse(
      400,
      "Bad Request",
      banglalinkResponse("1004", "Invalid Request", { clienttransid }),
    );
  }

  if (apicode === "2") {
    const cli = asString(payload.cli) || "TESTCLI";
    return localResponse(
      200,
      "OK",
      banglalinkResponse("1000", "Success", {
        clienttransid,
        isAvailable: String(cli.toUpperCase() !== "INVALIDCLI"),
        cli,
      }),
    );
  }

  if (apicode === "3") {
    return localResponse(
      200,
      "OK",
      banglalinkResponse("1000", "Success", {
        clienttransid,
        availablebalance: String(100000 + Math.floor(Math.random() * 7000000)),
      }),
    );
  }

  if (apicode === "4") {
    const msisdn = asArray(payload.msisdn);
    const deliverystatus = (msisdn.length > 0 ? msisdn : ["8801700000000"]).map(
      (number, index) => `${number}-${DELIVERY_STATES[index % DELIVERY_STATES.length]}`,
    );

    return localResponse(
      200,
      "OK",
      banglalinkResponse("1000", "Success", {
        clienttransid,
        deliverystatus,
      }),
    );
  }

  if (["1", "5", "6"].includes(apicode)) {
    const failureHint = asString(payload.message).toLowerCase().includes("fail");
    if (failureHint) {
      return localResponse(
        500,
        "Internal Server Error",
        banglalinkResponse("1020", "Failure", {
          clienttransid,
          serverReferenceCode: `BL ${nowCompact()}-${randomDigits(11)}-AT${randomDigits(7)}-${randomDigits(10)}`,
        }),
      );
    }

    return localResponse(
      200,
      "OK",
      banglalinkResponse("1000", "Success", {
        clienttransid,
        serverReferenceCode: `BL ${nowCompact()}-${randomDigits(11)}-AT${randomDigits(7)}-${randomDigits(10)}`,
      }),
    );
  }

  return localResponse(
    400,
    "Bad Request",
    banglalinkResponse("1004", "Invalid Request", { clienttransid }),
  );
};

const handleRobiToken = (payload: Record<string, unknown>): RequestExecutionResult => {
  if (!asString(payload.username) || !asString(payload.password)) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      description: "API Auth Fail",
      errorCode: 1508,
    });
  }

  return localResponse(200, "OK", {
    token: `demo-token-${randomDigits(18)}`,
    refresh_token: `demo-refresh-${randomDigits(18)}`,
  });
};

const handleRobiRefresh = (headers: Record<string, string>): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return unauthorized();
  }

  return localResponse(200, "OK", {
    token: `demo-token-${randomDigits(18)}`,
    refresh_token: `demo-refresh-${randomDigits(18)}`,
  });
};

const handleRobiSend = (
  headers: Record<string, string>,
  payload: Record<string, unknown>,
): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return unauthorized();
  }

  const receiver = asArray(payload.receiver);
  if (
    !asString(payload.sender) ||
    receiver.length === 0 ||
    !asString(payload.content) ||
    !asString(payload.msgType) ||
    !asString(payload.requestType)
  ) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      description: "Missing parameter",
      msgCost: "0.0",
      currentBalance: "49999.7915",
      contentType: Number(payload.contentType) || 1,
      msgCount: 0,
      errorCode: 1505,
      messageId: null,
    });
  }

  const msgCount = receiver.length;
  const msgCost = (msgCount * 0.0139).toFixed(5);

  return localResponse(200, "OK", {
    status: "SUCCESS",
    description: "Message sent",
    msgCost,
    currentBalance: (50000 - Number(msgCost)).toFixed(4),
    contentType: Number(payload.contentType) || 1,
    msgCount,
    errorCode: 0,
    messageId: Number(randomDigits(18)),
  });
};

const handleRobiStatus = (
  headers: Record<string, string>,
  url: URL,
): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return unauthorized();
  }

  const sender = asString(url.searchParams.get("sender"));
  const receiver = asString(url.searchParams.get("receiver"));
  const messageId = asString(url.searchParams.get("messageId"));

  if (!sender || !receiver || !messageId) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      description: "Missing parameter",
      msgCost: "0.00000",
      duringMsgBalance: "49999.7776",
      contentType: 1,
      msgCount: 0,
      errorCode: 1505,
      messageId,
    });
  }

  return localResponse(200, "OK", {
    status: "SUCCESS",
    description: randomFrom(ROBI_STATUS_TEXT, "Successfully transmitted"),
    msgCost: "0.01390",
    duringMsgBalance: "49999.7776",
    contentType: 1,
    msgCount: 1,
    errorCode: 0,
    messageId: Number(messageId) || Number(randomDigits(18)),
  });
};

const handleRobiBalance = (
  headers: Record<string, string>,
  url: URL,
): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return unauthorized();
  }

  const username = asString(url.searchParams.get("username"));
  if (!username) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      errorCode: 1505,
      description: "Missing parameter",
    });
  }

  return localResponse(200, "OK", {
    status: "SUCCESS",
    guiBalance: (100000 + Math.random() * 10000).toFixed(5),
    apiBalance: (500 + Math.random() * 300).toFixed(5),
  });
};

const attUnauthorized = (): RequestExecutionResult => {
  return localResponse(401, "Unauthorized", {
    status: "FAILED",
    errorCode: "ATT1501",
    description: "Invalid or expired access token",
  });
};

const normalizedAttCarrier = (value: unknown): string => {
  const carrier = asString(value).toLowerCase();
  return carrier || ATT_CARRIER;
};

const ensureAttCarrier = (value: unknown): RequestExecutionResult | null => {
  const carrier = normalizedAttCarrier(value);
  if (carrier !== ATT_CARRIER) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      errorCode: "ATT1510",
      description: "Unsupported carrier. AT&T SMSC mock accepts carrier='att' only.",
    });
  }
  return null;
};

const handleAttToken = (payload: Record<string, unknown>): RequestExecutionResult => {
  if (
    !asString(payload.username) ||
    !asString(payload.password) ||
    !asString(payload.clientId) ||
    !asString(payload.clientSecret)
  ) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing required authentication parameter",
    });
  }

  return localResponse(200, "OK", {
    status: "SUCCESS",
    tokenType: "Bearer",
    accessToken: `att-access-${randomDigits(24)}`,
    refreshToken: `att-refresh-${randomDigits(24)}`,
    expiresIn: 3600,
    scope: "sms.submit sms.status account.balance",
  });
};

const handleAttSendSms = (
  headers: Record<string, string>,
  payload: Record<string, unknown>,
): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return attUnauthorized();
  }

  const carrierValidation = ensureAttCarrier(payload.carrier);
  if (carrierValidation) {
    return carrierValidation;
  }

  const recipients = asArray(payload.msisdn);
  const accountId = asString(payload.accountId);
  const senderId = asString(payload.senderId);
  const content = asString(payload.content);
  const clientMessageId = asString(payload.clientMessageId) || "demo";

  if (!accountId || !senderId || !content || recipients.length === 0) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing required message parameter",
      clientMessageId,
    });
  }

  const messageRateUsd = 0.0075;
  const msgCount = recipients.length;
  const segmentCount = Math.max(1, Math.ceil(content.length / 160));
  const totalCost = messageRateUsd * msgCount * segmentCount;

  return localResponse(200, "OK", {
    status: "SUCCESS",
    description: "Message accepted by AT&T SMSC mock gateway",
    accountId,
    carrier: ATT_CARRIER,
    providerMessageId: `ATTSMS${nowCompact()}${randomDigits(6)}`,
    clientMessageId,
    segmentCount,
    msgCount,
    acceptedRecipients: recipients,
    messageRateUsd: messageRateUsd.toFixed(4),
    totalCostUsd: totalCost.toFixed(4),
    remainingBalanceUsd: (1000 - totalCost).toFixed(4),
    acceptedAt: new Date().toISOString(),
    errorCode: 0,
  });
};

const handleAttStatus = (
  headers: Record<string, string>,
  url: URL,
): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return attUnauthorized();
  }

  const carrierValidation = ensureAttCarrier(url.searchParams.get("carrier"));
  if (carrierValidation) {
    return carrierValidation;
  }

  const providerMessageId = asString(url.searchParams.get("providerMessageId"));
  const msisdn = asString(url.searchParams.get("msisdn"));

  if (!providerMessageId || !msisdn) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing required status lookup parameter",
    });
  }

  const deliveryStatus = randomFrom(ATT_DELIVERY_STATES, "DELIVERED");
  const isFinal = deliveryStatus !== "PENDING";

  return localResponse(200, "OK", {
    status: "SUCCESS",
    carrier: ATT_CARRIER,
    providerMessageId,
    msisdn,
    deliveryStatus,
    carrierStatusCode: isFinal ? "000" : "102",
    finalStatus: isFinal,
    submittedAt: new Date(Date.now() - 180000).toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    errorCode: 0,
  });
};

const handleAttBalance = (
  headers: Record<string, string>,
  url: URL,
): RequestExecutionResult => {
  const token = bearerToken(headers);
  if (!token || token.includes("expired")) {
    return attUnauthorized();
  }

  const accountId = asString(url.searchParams.get("accountId"));
  if (!accountId) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing accountId parameter",
    });
  }

  return localResponse(200, "OK", {
    status: "SUCCESS",
    accountId,
    currency: "USD",
    availableBalanceUsd: (1000 + Math.random() * 250).toFixed(4),
    reservedBalanceUsd: (5 + Math.random() * 15).toFixed(4),
    lowBalanceThresholdUsd: "50.0000",
    updatedAt: new Date().toISOString(),
    errorCode: 0,
  });
};

const legacyFailure = (errorCode: number, errorText: string): Record<string, unknown> => ({
  MessageID: 0,
  Status: -1,
  StatusText: "Error occurred",
  ErrorCode: errorCode,
  ErrorText: errorText,
  SMSCount: 0,
  CurrentCredit: Number((80000 + Math.random() * 2000).toFixed(2)),
});

const legacySuccess = (
  status: number,
  statusText: string,
  smsCount = 1,
  messageId = Number(randomDigits(6)),
): Record<string, unknown> => ({
  MessageID: messageId,
  Status: status,
  StatusText: statusText,
  ErrorCode: 0,
  ErrorText: "",
  SMSCount: smsCount,
  CurrentCredit: Number((80000 - smsCount).toFixed(2)),
});

const mergedLegacyPayload = (url: URL, payload: Record<string, unknown>): Record<string, unknown> => {
  const merged: Record<string, unknown> = { ...payload };
  for (const [key, value] of url.searchParams.entries()) {
    if (!(key in merged)) {
      merged[key] = value;
    }
  }
  return merged;
};

const handleLegacySendTextMessage = (
  url: URL,
  payload: Record<string, unknown>,
): RequestExecutionResult => {
  const merged = mergedLegacyPayload(url, payload);
  if (
    !asString(merged.Username) ||
    !asString(merged.Password) ||
    !asString(merged.From) ||
    !asString(merged.To) ||
    !asString(merged.Message)
  ) {
    return localResponse(400, "Bad Request", legacyFailure(1505, "Missing Parameter"));
  }

  return localResponse(200, "OK", legacySuccess(0, "Pending", 1));
};

const handleLegacySendTextMultiMessage = (
  url: URL,
  payload: Record<string, unknown>,
): RequestExecutionResult => {
  const merged = mergedLegacyPayload(url, payload);
  const recipients = asString(merged.To)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (
    !asString(merged.Username) ||
    !asString(merged.Password) ||
    !asString(merged.From) ||
    recipients.length === 0 ||
    !asString(merged.Message)
  ) {
    return localResponse(400, "Bad Request", legacyFailure(1505, "Missing Parameter"));
  }

  return localResponse(200, "OK", legacySuccess(0, "Pending", recipients.length));
};

const handleLegacyStatus = (url: URL, payload: Record<string, unknown>): RequestExecutionResult => {
  const merged = mergedLegacyPayload(url, payload);
  const messageId = Number(merged.MessageId);

  if (!asString(merged.Username) || !asString(merged.Password) || !Number.isFinite(messageId)) {
    return localResponse(400, "Bad Request", legacyFailure(1504, "Invalid Parameter"));
  }

  return localResponse(200, "OK", legacySuccess(1, "successfully transmitted", 1, messageId));
};

const handleTeletalk = (payload: Record<string, unknown>): RequestExecutionResult => {
  const operation = asString(payload.op).toUpperCase();
  const user = asString(payload.user);
  const pass = asString(payload.pass);

  if (!operation || !user || !pass) {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      scode: "1505",
      details: "MISSING PARAMETER",
      server: "BULKSMS.TELETALK.COM.BD",
    });
  }

  if (operation === "BALANCE") {
    return localResponse(200, "OK", {
      status: "SUCCESS",
      scode: "1",
      current_credit: "63185.60",
      credit_inheritance: "NO",
      server: "BULKSMS.TELETALK.COM.BD",
      cid: asString(payload.cid) || "1234567890",
    });
  }

  if (operation === "STATUS") {
    const smsId = asString(payload.sms_id) || `AV${randomDigits(22)}`;
    return localResponse(200, "OK", {
      status: "SUCCESS",
      scode: "1",
      details: `ID=${smsId}|Successfully transmitted`,
      server: "BULKSMS.TELETALK.COM.BD",
      sms_id: smsId,
    });
  }

  if (operation === "SMS") {
    const mobiles = asPipeArray(payload.mobile);
    const messages = asPipeArray(payload.sms);
    const charsets = asPipeArray(payload.charset);
    const total = Math.max(mobiles.length, messages.length, 1);

    const details = [];
    for (let index = 0; index < total; index += 1) {
      const mobile = mobiles[index] || `8801555555${String(index).padStart(3, "0")}`;
      const text = messages[index] || messages[0] || "Test message";
      const charset = charsets[index] || charsets[0] || "ASCII";
      const messageId = `AV${nowCompact()}${randomDigits(6)}`;

      details.push(
        `M=${mobile},ID=${messageId},CHAR=${text.length},DC=${charset.toUpperCase() === "UTF-8" ? 2 : 1}`,
      );
    }

    const processingDetails = new Array(total).fill("RS").join("|");

    return localResponse(200, "OK", {
      status: "SUCCESS",
      scode: "1",
      details: `TOTAL VALID RECORD=${total}|${details.join("|")}`,
      server: "BULKSMS.TELETALK.COM.BD",
      sms_class: asString(payload.smsclass) || "GENERAL",
      processing_details: `TOTAL RECORD=${total}|${processingDetails}`,
      credit_deducted: total,
      current_credit: (63185.6 - total).toFixed(2),
      credit_inheritance: "NO",
      chunk_id: Number(randomDigits(5)),
      cid: asString(payload.cid) || "1234567890",
    });
  }

  return localResponse(400, "Bad Request", {
    status: "FAILED",
    scode: "1504",
    details: "INVALID OPERATION",
    server: "BULKSMS.TELETALK.COM.BD",
  });
};

export const simulateLocalMockResponse = (
  template: ApiTemplate,
  endpoint: string,
  headers: Record<string, string>,
  payloadValue: unknown,
): RequestExecutionResult => {
  const payload = toObject(payloadValue);

  try {
    const url = parseEndpoint(endpoint);
    const path = url.pathname.toLowerCase();

    if (path.endsWith("/api/gp/ecmapigw.v3") || path.endsWith("/api/gp/ecmapigw/v3")) {
      return handleGp(payload);
    }

    if (path.endsWith("/api/banglalink/smsapigw")) {
      return handleBanglalink(payload);
    }

    if (path.endsWith("/api/robi/auth/tokens")) {
      return handleRobiToken(payload);
    }

    if (path.endsWith("/api/robi/auth/token/refresh")) {
      return handleRobiRefresh(headers);
    }

    if (path.endsWith("/api/robi/sms/send")) {
      return handleRobiSend(headers, payload);
    }

    if (path.endsWith("/api/robi/sms/status")) {
      return handleRobiStatus(headers, url);
    }

    if (path.endsWith("/api/robi/balance")) {
      return handleRobiBalance(headers, url);
    }

    if (path.endsWith("/api/robi-v2/sendtextmessage")) {
      return handleLegacySendTextMessage(url, payload);
    }

    if (path.endsWith("/api/robi-v2/sendtextmultimessage")) {
      return handleLegacySendTextMultiMessage(url, payload);
    }

    if (path.endsWith("/api/robi-v2/getmessagestatus")) {
      return handleLegacyStatus(url, payload);
    }

    if (path.endsWith("/api/teletalk/jlinktbls.php")) {
      return handleTeletalk(payload);
    }

    if (path.endsWith("/api/att-smsc/v1/auth/token") || path.endsWith("/api/us-smsc/v1/auth/token")) {
      return handleAttToken(payload);
    }

    if (path.endsWith("/api/att-smsc/v1/messages/send") || path.endsWith("/api/us-smsc/v1/messages/send")) {
      return handleAttSendSms(headers, payload);
    }

    if (
      path.endsWith("/api/att-smsc/v1/messages/status") ||
      path.endsWith("/api/us-smsc/v1/messages/status")
    ) {
      return handleAttStatus(headers, url);
    }

    if (
      path.endsWith("/api/att-smsc/v1/accounts/balance") ||
      path.endsWith("/api/us-smsc/v1/accounts/balance")
    ) {
      return handleAttBalance(headers, url);
    }

    return localResponse(404, "Not Found", {
      status: "FAILED",
      description: "Route is not defined in local mock simulator.",
      template: template.id,
      endpoint,
      errorCode: 1504,
    });
  } catch {
    return localResponse(400, "Bad Request", {
      status: "FAILED",
      description: "Invalid endpoint URL.",
      template: template.id,
      endpoint,
      errorCode: 1504,
    });
  }
};
