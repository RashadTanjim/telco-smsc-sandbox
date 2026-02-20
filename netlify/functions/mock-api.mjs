const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};

const ROUTES = [
  "gp/ecmapigw.v3",
  "banglalink/smsapigw",
  "robi/auth/tokens",
  "robi/auth/token/refresh",
  "robi/sms/send",
  "robi/sms/status",
  "robi/balance",
  "robi-v2/sendtextmessage",
  "robi-v2/sendtextmultimessage",
  "robi-v2/getmessagestatus",
  "teletalk/jlinktbls.php",
  "att-smsc/v1/auth/token",
  "att-smsc/v1/messages/send",
  "att-smsc/v1/messages/status",
  "att-smsc/v1/accounts/balance",
  "us-smsc/v1/auth/token",
  "us-smsc/v1/messages/send",
  "us-smsc/v1/messages/status",
  "us-smsc/v1/accounts/balance",
];

const DELIVERY_STATES = ["Delivered", "UnDelivered", "Delivery Pending"];
const ROBI_STATUS_TEXT = [
  "Successfully transmitted",
  "Undelivered",
  "Delivery pending",
];
const ATT_CARRIER = "att";
const ATT_DELIVERY_STATES = ["DELIVERED", "UNDELIVERED", "PENDING"];

const jsonResponse = (statusCode, payload) => ({
  statusCode,
  headers: CORS_HEADERS,
  body: JSON.stringify(payload),
});

const nowCompact = () => {
  const iso = new Date().toISOString();
  return iso.replace(/\D/g, "").slice(0, 14);
};

const randomDigits = (length) => {
  let out = "";
  for (let index = 0; index < length; index += 1) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
};

const randomFrom = (items, fallback) => {
  if (!Array.isArray(items) || items.length === 0) {
    return fallback;
  }
  const index = Math.floor(Math.random() * items.length);
  return items[index] ?? fallback;
};

const parseJsonBody = (event) => {
  if (!event.body) {
    return {};
  }

  try {
    const parsed = JSON.parse(event.body);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
};

const cleanString = (value) => (typeof value === "string" ? value.trim() : "");

const valueToArray = (value) => {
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

const valueToPipeArray = (value) => {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
};

const bearerToken = (event) => {
  const authHeader = event.headers?.authorization ?? event.headers?.Authorization;
  if (typeof authHeader !== "string") {
    return "";
  }

  const prefix = "bearer ";
  if (!authHeader.toLowerCase().startsWith(prefix)) {
    return "";
  }

  return authHeader.slice(prefix.length).trim();
};

const unauthorizedResponse = () =>
  jsonResponse(401, {
    error: "Unauthorized",
    message: "Token has expired",
  });

const gpResponse = (code, description, fields = {}) => ({
  statusInfo: {
    statusCode: code,
    errordescription: description,
    ...fields,
  },
});

const banglalinkResponse = (code, description, fields = {}) => ({
  statusInfo: {
    statusCode: code,
    errordescription: description,
    ...fields,
  },
});

const normalizeRoute = (value) =>
  cleanString(value)
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();

const routeFromPath = (pathValue) => {
  const path = cleanString(pathValue);
  if (!path) {
    return "";
  }

  const lowerPath = path.toLowerCase();
  const apiPrefix = "/api/";
  const fnPrefix = "/.netlify/functions/mock-api/";

  if (lowerPath.startsWith(apiPrefix)) {
    return normalizeRoute(path.slice(apiPrefix.length));
  }

  if (lowerPath.startsWith(fnPrefix)) {
    return normalizeRoute(path.slice(fnPrefix.length));
  }

  return "";
};

const routeFromRawUrl = (rawUrl) => {
  const value = cleanString(rawUrl);
  if (!value) {
    return "";
  }

  try {
    const parsedUrl = new URL(value);
    const routeFromQuery = normalizeRoute(parsedUrl.searchParams.get("route"));
    if (routeFromQuery) {
      return routeFromQuery;
    }
    return routeFromPath(parsedUrl.pathname);
  } catch {
    return routeFromPath(value);
  }
};

const getHeader = (headers, key) => {
  if (!headers || typeof headers !== "object") {
    return "";
  }

  const entry = Object.entries(headers).find(([name]) => name.toLowerCase() === key.toLowerCase());
  return typeof entry?.[1] === "string" ? entry[1] : "";
};

const resolveRoute = (event) => {
  const routeFromQuery = normalizeRoute(event.queryStringParameters?.route);
  if (routeFromQuery) {
    return routeFromQuery;
  }

  const routeFromMultiQuery = normalizeRoute(event.multiValueQueryStringParameters?.route?.[0]);
  if (routeFromMultiQuery) {
    return routeFromMultiQuery;
  }

  const routeFromUrl = routeFromRawUrl(event.rawUrl);
  if (routeFromUrl) {
    return routeFromUrl;
  }

  const routeCandidates = [
    event.path,
    event.rawPath,
    getHeader(event.headers, "x-original-uri"),
    getHeader(event.headers, "x-forwarded-uri"),
    getHeader(event.headers, "x-nf-original-pathname"),
  ];

  for (const candidate of routeCandidates) {
    const resolved = routeFromPath(candidate);
    if (resolved) {
      return resolved;
    }
  }

  return "";
};

const removeRouteFromQuery = (query) => {
  if (!query) {
    return {};
  }

  const next = { ...query };
  delete next.route;
  return next;
};

const handleGp = (payload) => {
  const apicode = cleanString(payload.apicode);
  const clienttransid = cleanString(payload.clienttransid) || randomDigits(25);

  if (!cleanString(payload.username) || !cleanString(payload.password) || !apicode) {
    return gpResponse("1004", "Invalid Request", { clienttransid });
  }

  if (apicode === "2") {
    const cli = cleanString(payload.cli) || "GP-CLI";
    return gpResponse("1000", "Success", {
      clienttransid,
      cli,
      isAvailable: String(cli.toUpperCase() !== "INVALIDCLI"),
    });
  }

  if (apicode === "3") {
    return gpResponse("1000", "Success", {
      clienttransid,
      availablebalance: String(500000 + Math.floor(Math.random() * 4000000)),
    });
  }

  if (apicode === "4") {
    const msisdn = valueToArray(payload.msisdn);
    const deliverystatus = (msisdn.length > 0 ? msisdn : ["01711000000"]).map(
      (number, index) => `${number}-${DELIVERY_STATES[index % DELIVERY_STATES.length]}`,
    );

    return gpResponse("1000", "Success", {
      clienttransid,
      deliverystatus,
    });
  }

  if (["1", "5", "6"].includes(apicode)) {
    return gpResponse("1000", "Success", {
      clienttransid,
      serverReferenceCode: `GP${nowCompact()}-${cleanString(payload.bill_msisdn) || "01310000000"}-${randomDigits(25)}`,
    });
  }

  return gpResponse("1004", "Invalid Request", { clienttransid });
};

const handleBanglalink = (payload) => {
  const apicode = cleanString(payload.apicode);
  const clienttransid = cleanString(payload.clienttransid) || randomDigits(14);

  if (!cleanString(payload.username) || !cleanString(payload.password) || !apicode) {
    return banglalinkResponse("1004", "Invalid Request", { clienttransid });
  }

  if (apicode === "2") {
    const cli = cleanString(payload.cli) || "TESTCLI";
    return banglalinkResponse("1000", "Success", {
      clienttransid,
      isAvailable: String(cli.toUpperCase() !== "INVALIDCLI"),
      cli,
    });
  }

  if (apicode === "3") {
    return banglalinkResponse("1000", "Success", {
      clienttransid,
      availablebalance: String(100000 + Math.floor(Math.random() * 7000000)),
    });
  }

  if (apicode === "4") {
    const msisdn = valueToArray(payload.msisdn);
    const deliverystatus = (msisdn.length > 0 ? msisdn : ["8801700000000"]).map(
      (number, index) => `${number}-${DELIVERY_STATES[index % DELIVERY_STATES.length]}`,
    );

    return banglalinkResponse("1000", "Success", {
      clienttransid,
      deliverystatus,
    });
  }

  if (["1", "5", "6"].includes(apicode)) {
    const looksFailed = cleanString(payload.message).toLowerCase().includes("fail");
    if (looksFailed) {
      return banglalinkResponse("1020", "Failure", {
        clienttransid,
        serverReferenceCode: `BL ${nowCompact()}-${randomDigits(11)}-AT${randomDigits(7)}-${randomDigits(10)}`,
      });
    }

    return banglalinkResponse("1000", "Success", {
      clienttransid,
      serverReferenceCode: `BL ${nowCompact()}-${randomDigits(11)}-AT${randomDigits(7)}-${randomDigits(10)}`,
    });
  }

  return banglalinkResponse("1004", "Invalid Request", { clienttransid });
};

const handleRobiTokenGen = (payload) => {
  if (!cleanString(payload.username) || !cleanString(payload.password)) {
    return jsonResponse(400, {
      status: "FAILED",
      description: "API Auth Fail",
      errorCode: 1508,
    });
  }

  return jsonResponse(200, {
    token: `demo-token-${randomDigits(18)}`,
    refresh_token: `demo-refresh-${randomDigits(18)}`,
  });
};

const handleRobiRefresh = (event) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return unauthorizedResponse();
  }

  return jsonResponse(200, {
    token: `demo-token-${randomDigits(18)}`,
    refresh_token: `demo-refresh-${randomDigits(18)}`,
  });
};

const handleRobiSend = (event, payload) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return unauthorizedResponse();
  }

  const receiver = valueToArray(payload.receiver);
  if (
    !cleanString(payload.sender) ||
    receiver.length === 0 ||
    !cleanString(payload.content) ||
    !cleanString(payload.msgType) ||
    !cleanString(payload.requestType)
  ) {
    return jsonResponse(400, {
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

  return jsonResponse(200, {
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

const handleRobiStatus = (event, query) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return unauthorizedResponse();
  }

  const sender = cleanString(query.sender);
  const receiver = cleanString(query.receiver);
  const messageId = cleanString(query.messageId);

  if (!sender || !receiver || !messageId) {
    return jsonResponse(400, {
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

  return jsonResponse(200, {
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

const handleRobiBalance = (event, query) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return unauthorizedResponse();
  }

  if (!cleanString(query.username)) {
    return jsonResponse(400, {
      status: "FAILED",
      errorCode: 1505,
      description: "Missing parameter",
    });
  }

  return jsonResponse(200, {
    status: "SUCCESS",
    guiBalance: (100000 + Math.random() * 10000).toFixed(5),
    apiBalance: (500 + Math.random() * 300).toFixed(5),
  });
};

const attUnauthorizedResponse = () =>
  jsonResponse(401, {
    status: "FAILED",
    errorCode: "ATT1501",
    description: "Invalid or expired access token",
  });

const normalizedAttCarrier = (carrierValue) => {
  const carrier = cleanString(carrierValue).toLowerCase();
  return carrier || ATT_CARRIER;
};

const ensureAttCarrier = (carrierValue) => {
  const carrier = normalizedAttCarrier(carrierValue);
  if (carrier !== ATT_CARRIER) {
    return jsonResponse(400, {
      status: "FAILED",
      errorCode: "ATT1510",
      description: "Unsupported carrier. AT&T SMSC mock accepts carrier='att' only.",
    });
  }
  return null;
};

const handleAttTokenGen = (payload) => {
  if (
    !cleanString(payload.username) ||
    !cleanString(payload.password) ||
    !cleanString(payload.clientId) ||
    !cleanString(payload.clientSecret)
  ) {
    return jsonResponse(400, {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing required authentication parameter",
    });
  }

  return jsonResponse(200, {
    status: "SUCCESS",
    tokenType: "Bearer",
    accessToken: `att-access-${randomDigits(24)}`,
    refreshToken: `att-refresh-${randomDigits(24)}`,
    expiresIn: 3600,
    scope: "sms.submit sms.status account.balance",
  });
};

const handleAttSendSms = (event, payload) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return attUnauthorizedResponse();
  }

  const carrierValidation = ensureAttCarrier(payload.carrier);
  if (carrierValidation) {
    return carrierValidation;
  }

  const recipients = valueToArray(payload.msisdn);
  const accountId = cleanString(payload.accountId);
  const senderId = cleanString(payload.senderId);
  const content = cleanString(payload.content);
  const clientMessageId = cleanString(payload.clientMessageId) || "demo";

  if (!accountId || !senderId || !content || recipients.length === 0) {
    return jsonResponse(400, {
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

  return jsonResponse(200, {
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

const handleAttStatus = (event, query) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return attUnauthorizedResponse();
  }

  const carrierValidation = ensureAttCarrier(query.carrier);
  if (carrierValidation) {
    return carrierValidation;
  }

  const providerMessageId = cleanString(query.providerMessageId);
  const msisdn = cleanString(query.msisdn);

  if (!providerMessageId || !msisdn) {
    return jsonResponse(400, {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing required status lookup parameter",
    });
  }

  const deliveryStatus = randomFrom(ATT_DELIVERY_STATES, "DELIVERED");
  const isFinal = deliveryStatus !== "PENDING";

  return jsonResponse(200, {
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

const handleAttBalance = (event, query) => {
  const token = bearerToken(event);
  if (!token || token.includes("expired")) {
    return attUnauthorizedResponse();
  }

  const accountId = cleanString(query.accountId);
  if (!accountId) {
    return jsonResponse(400, {
      status: "FAILED",
      errorCode: "ATT1505",
      description: "Missing accountId parameter",
    });
  }

  return jsonResponse(200, {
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

const toLegacyPayload = (event, payload) => ({
  ...removeRouteFromQuery(event.queryStringParameters),
  ...payload,
});

const legacyFailure = (errorCode, errorText) => ({
  MessageID: 0,
  Status: -1,
  StatusText: "Error occurred",
  ErrorCode: errorCode,
  ErrorText: errorText,
  SMSCount: 0,
  CurrentCredit: Number((80000 + Math.random() * 2000).toFixed(2)),
});

const legacySuccess = (status, statusText, smsCount = 1, messageId = Number(randomDigits(6))) => ({
  MessageID: messageId,
  Status: status,
  StatusText: statusText,
  ErrorCode: 0,
  ErrorText: "",
  SMSCount: smsCount,
  CurrentCredit: Number((80000 - smsCount).toFixed(2)),
});

const handleRobiLegacySendTextMessage = (event, payload) => {
  const merged = toLegacyPayload(event, payload);
  if (
    !cleanString(merged.Username) ||
    !cleanString(merged.Password) ||
    !cleanString(merged.From) ||
    !cleanString(merged.To) ||
    !cleanString(merged.Message)
  ) {
    return jsonResponse(400, legacyFailure(1505, "Missing Parameter"));
  }

  return jsonResponse(200, legacySuccess(0, "Pending", 1));
};

const handleRobiLegacySendTextMultiMessage = (event, payload) => {
  const merged = toLegacyPayload(event, payload);
  const recipients = cleanString(merged.To)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (
    !cleanString(merged.Username) ||
    !cleanString(merged.Password) ||
    !cleanString(merged.From) ||
    recipients.length === 0 ||
    !cleanString(merged.Message)
  ) {
    return jsonResponse(400, legacyFailure(1505, "Missing Parameter"));
  }

  return jsonResponse(200, legacySuccess(0, "Pending", recipients.length));
};

const handleRobiLegacyGetMessageStatus = (event, payload) => {
  const merged = toLegacyPayload(event, payload);
  const messageId = Number(merged.MessageId);
  if (!cleanString(merged.Username) || !cleanString(merged.Password) || !Number.isFinite(messageId)) {
    return jsonResponse(400, legacyFailure(1504, "Invalid Parameter"));
  }

  return jsonResponse(200, legacySuccess(1, "successfully transmitted", 1, messageId));
};

const handleTeletalk = (event, payload) => {
  const merged = {
    ...removeRouteFromQuery(event.queryStringParameters),
    ...payload,
  };

  const operation = cleanString(merged.op).toUpperCase();
  const user = cleanString(merged.user);
  const pass = cleanString(merged.pass);

  if (!operation || !user || !pass) {
    return jsonResponse(400, {
      status: "FAILED",
      scode: "1505",
      details: "MISSING PARAMETER",
      server: "BULKSMS.TELETALK.COM.BD",
    });
  }

  if (operation === "BALANCE") {
    return jsonResponse(200, {
      status: "SUCCESS",
      scode: "1",
      current_credit: "63185.60",
      credit_inheritance: "NO",
      server: "BULKSMS.TELETALK.COM.BD",
      cid: cleanString(merged.cid) || "1234567890",
    });
  }

  if (operation === "STATUS") {
    return jsonResponse(200, {
      status: "SUCCESS",
      scode: "1",
      details: `ID=${cleanString(merged.sms_id) || `AV${randomDigits(22)}`}|Successfully transmitted`,
      server: "BULKSMS.TELETALK.COM.BD",
      sms_id: cleanString(merged.sms_id) || `AV${randomDigits(22)}`,
    });
  }

  if (operation === "SMS") {
    const mobiles = valueToPipeArray(merged.mobile);
    const messages = valueToPipeArray(merged.sms);
    const charsets = valueToPipeArray(merged.charset);
    const total = Math.max(mobiles.length, messages.length, 1);

    const details = [];
    for (let index = 0; index < total; index += 1) {
      const mobile = mobiles[index] || `8801555555${String(index).padStart(3, "0")}`;
      const text = messages[index] || messages[0] || "Test message";
      const charset = charsets[index] || charsets[0] || "ASCII";
      const msgId = `AV${nowCompact()}${randomDigits(6)}`;
      details.push(`M=${mobile},ID=${msgId},CHAR=${text.length},DC=${charset.toUpperCase() === "UTF-8" ? 2 : 1}`);
    }

    const processingParts = new Array(total).fill("RS").join("|");

    return jsonResponse(200, {
      status: "SUCCESS",
      scode: "1",
      details: `TOTAL VALID RECORD=${total}|${details.join("|")}`,
      server: "BULKSMS.TELETALK.COM.BD",
      sms_class: cleanString(merged.smsclass) || "GENERAL",
      processing_details: `TOTAL RECORD=${total}|${processingParts}`,
      credit_deducted: total,
      current_credit: (63185.6 - total).toFixed(2),
      credit_inheritance: "NO",
      chunk_id: Number(randomDigits(5)),
      cid: cleanString(merged.cid) || "1234567890",
    });
  }

  return jsonResponse(400, {
    status: "FAILED",
    scode: "1504",
    details: "INVALID OPERATION",
    server: "BULKSMS.TELETALK.COM.BD",
  });
};

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: CORS_HEADERS,
      body: "",
    };
  }

  const route = resolveRoute(event);
  const payload = parseJsonBody(event);
  const query = removeRouteFromQuery(event.queryStringParameters);

  if (!route) {
    return jsonResponse(400, {
      error: "Missing route query parameter",
      usage: "/api/<mock-route>",
      availableRoutes: ROUTES,
    });
  }

  if (route === "gp/ecmapigw.v3" || route === "gp/ecmapigw/v3") {
    return jsonResponse(200, handleGp(payload));
  }

  if (route === "banglalink/smsapigw") {
    return jsonResponse(200, handleBanglalink(payload));
  }

  if (route === "robi/auth/tokens") {
    return handleRobiTokenGen(payload);
  }

  if (route === "robi/auth/token/refresh") {
    return handleRobiRefresh(event);
  }

  if (route === "robi/sms/send") {
    return handleRobiSend(event, payload);
  }

  if (route === "robi/sms/status") {
    return handleRobiStatus(event, query);
  }

  if (route === "robi/balance") {
    return handleRobiBalance(event, query);
  }

  if (route === "robi-v2/sendtextmessage") {
    return handleRobiLegacySendTextMessage(event, payload);
  }

  if (route === "robi-v2/sendtextmultimessage") {
    return handleRobiLegacySendTextMultiMessage(event, payload);
  }

  if (route === "robi-v2/getmessagestatus") {
    return handleRobiLegacyGetMessageStatus(event, payload);
  }

  if (route === "teletalk/jlinktbls.php") {
    return handleTeletalk(event, payload);
  }

  if (route === "att-smsc/v1/auth/token" || route === "us-smsc/v1/auth/token") {
    return handleAttTokenGen(payload);
  }

  if (route === "att-smsc/v1/messages/send" || route === "us-smsc/v1/messages/send") {
    return handleAttSendSms(event, payload);
  }

  if (route === "att-smsc/v1/messages/status" || route === "us-smsc/v1/messages/status") {
    return handleAttStatus(event, query);
  }

  if (route === "att-smsc/v1/accounts/balance" || route === "us-smsc/v1/accounts/balance") {
    return handleAttBalance(event, query);
  }

  return jsonResponse(404, {
    error: `Route '${route}' is not mocked yet.`,
    availableRoutes: ROUTES,
  });
};
