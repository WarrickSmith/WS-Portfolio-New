# Deployment and mail verification

## Review before publishing

The [workflow](../.github/workflows/ci.yml) publishes `registry.wsapz.com/ws-portfolio-new:latest` on pushes to `main`. The [Compose file](../docker-compose.yml) pulls that image. For an isolated review of a branch use the [local instructions](../README.md) or build a separate image.

```sh
docker build -t portfolio-review .
docker run --rm --env-file .env -p 127.0.0.1:3000:3000 portfolio-review
```

## Portainer settings

Use the [environment template](../.env.example) as a checklist. Import settings into the stack’s environment and recreate the container when changing them. Do not commit filled-in environment files. The server generates a non-cacheable `/config.js` response with the public site key and two boolean flags. The Docker build needs no secrets.

| Setting | Purpose |
| --- | --- |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` | Outgoing mail host, login and password or app password |
| `SMTP_PORT`, `SMTP_SECURE` | Default 465 with implicit TLS. For STARTTLS use 587 and false. The transport requires encryption. |
| `NOTIFY_FROM` | Provider-authorised sender for both kinds of email. Defaults to the login address. |
| `NOTIFY_TO` | Visitor inbox. Defaults to the login address. |
| `CONTACT_TO` | Enquiry inbox. Defaults to the visitor inbox. |
| `RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | Public and private keys from the same Google reCAPTCHA v2 checkbox registration. Allow the intended domain in Google’s console. Use a development key pair for localhost. |
| `ENABLE_VISITOR_TRACKING` | Set true to enable [visitor reports](visitor-notifications.md). Default false. |
| `NOTIFY_PER_IP_PER_HOUR`, `NOTIFY_DAILY_LIMIT` | Visitor email attempt limits. Defaults 4 and 250. |
| `DEBUG_VISITOR_TRACKING` | Browser decision logging. Default false. |

Keep SMTP and Google’s verification endpoint reachable from the container. Restrict direct access to port 3000 to the trusted proxy. Forward `ws.wsapz.com` over HTTPS to the container, including `/api/*` and `/config.js`. Have NGINX overwrite `X-Real-IP` with the actual client address. The server falls back to the last forwarded address or the socket address. Avoid caching the HTML and runtime config.

## Smoke checks

1. Confirm `GET /healthz` returns `ok`. Check the startup log for configured SMTP, contact and visitor flags. These report configuration presence. They do not validate credentials.
2. Select a contact reason, complete reCAPTCHA and send a test to a mailbox you control. Confirm Reply addresses the visitor. The server fixes the sender, subject and recipient. It limits contact attempts to ten per IP per hour independently of visitor limits.
3. For `POST /api/contact`, expect 204 after SMTP accepts the message. Check 400 for invalid fields, 403 for invalid verification, 429 for throttling, 503 for verification unavailability and 502 for SMTP failure. With incomplete credentials the UI offers email drafts and the endpoint returns 404.
4. From a separate browser with reports enabled, open a project and leave the tab. Check the report and revisit within 24 hours to check suppression. Use `?owner=on` on your regular browser.
5. After approval and merge, pull the published image in Portainer and redeploy with the updated variables. Retain the previous image and its settings for rollback.
