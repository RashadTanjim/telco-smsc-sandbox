# Sandbox API Reference

This document describes mock routes exposed by the Netlify function router and the contract each route simulates.

## Routing Strategy

- Public route format: `/api/<path>`
- Netlify redirect: `/api/* -> /.netlify/functions/mock-api?route=:splat`
- Function entrypoint: `netlify/functions/mock-api.mjs`

## Endpoint Matrix

### Grameenphone (GP CMP v3)

- `POST /api/gp/ecmapigw.v3`
Auth: `username` + `password` in JSON body.
Operation key: `apicode`.

Supported apicodes:

- `1`, `5`, `6`: SMS submit response with `serverReferenceCode`
- `2`: CLI check response (`isAvailable`)
- `3`: Credit balance response (`availablebalance`)
- `4`: Delivery report response (`deliverystatus`)

### Banglalink Corporate BulkSMS

- `POST /api/banglalink/smsapigw`
Auth: `username` + `password` in JSON body.
Operation key: `apicode`.

Supported apicodes:

- `1`, `5`, `6`: Submit SMS
- `2`: CLI availability check
- `3`: Balance
- `4`: Delivery report

### Robi adaReach (Latest)

- `POST /api/robi/auth/tokens`
Body: `username`, `password`
Response: `token`, `refresh_token`

- `POST /api/robi/auth/token/refresh`
Header: `Authorization: Bearer <refresh_token>`
Response: rotated `token`, `refresh_token`

- `POST /api/robi/sms/send`
Header: `Authorization: Bearer <token>`
Body: `sender`, `receiver[]`, `contentType`, `content`, `msgType`, `requestType`

- `GET /api/robi/sms/status`
Header: `Authorization: Bearer <token>`
Query: `sender`, `messageId`, `receiver`

- `GET /api/robi/balance`
Header: `Authorization: Bearer <token>`
Query: `username`

### Robi adaReach (Legacy V2)

- `GET|POST /api/robi-v2/SendTextMessage`
Legacy parameters: `Username`, `Password`, `From`, `To`, `Message`

- `GET|POST /api/robi-v2/SendTextMultiMessage`
Legacy parameters: `Username`, `Password`, `From`, `To`, `Message`

- `GET|POST /api/robi-v2/GetMessageStatus`
Legacy parameters: `Username`, `Password`, `MessageId`

### Teletalk CHUNK SMS

- `POST /api/teletalk/jlinktbls.php`
Auth fields in body: `user`, `pass` and key fields.
Operation key: `op`.

Supported `op` values:

- `SMS`: returns chunk submit summary
- `STATUS`: returns message status payload
- `BALANCE`: returns credit details

### AT&T SMSC (USA Mock)

- `POST /api/att-smsc/v1/auth/token`
Body: `username`, `password`, `clientId`, `clientSecret`
Response: `accessToken`, `refreshToken`, `expiresIn`, `scope`

- `POST /api/att-smsc/v1/messages/send`
Header: `Authorization: Bearer <accessToken>`
Body: `accountId`, `senderId`, `msisdn[]`, `content`, `clientMessageId`, optional `carrier=att`

- `GET /api/att-smsc/v1/messages/status`
Header: `Authorization: Bearer <accessToken>`
Query: `providerMessageId`, `msisdn`, optional `carrier=att`

- `GET /api/att-smsc/v1/accounts/balance`
Header: `Authorization: Bearer <accessToken>`
Query: `accountId`

Legacy compatibility aliases are still accepted: `/api/us-smsc/v1/*`.

## Error Behavior

Common simulated failure behaviors:

- Missing required parameters produce structured `FAILED` payloads.
- Missing/expired bearer token on Robi routes returns HTTP `401` with:
  - `error: "Unauthorized"`
  - `message: "Token has expired"`
- Unknown route returns HTTP `404` with route inventory.

## Quick Curl Examples

```bash
curl -X POST http://localhost:8888/api/gp/ecmapigw.v3 \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo","apicode":"3","clienttransid":"demo"}'
```

```bash
curl -X POST http://localhost:8888/api/robi/auth/tokens \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo"}'
```

```bash
curl "http://localhost:8888/api/robi/balance?username=demo" \
  -H "Authorization: Bearer demo"
```

```bash
curl -X POST http://localhost:8888/api/att-smsc/v1/auth/token \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"demo","clientId":"demo","clientSecret":"demo"}'
```
