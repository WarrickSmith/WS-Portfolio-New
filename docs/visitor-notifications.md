# Unique visitor notifications

Enable SMTP and set `ENABLE_VISITOR_TRACKING=true` as described in the [deployment guide](deployment-guide.md). The flag takes effect on both server and browser. There is no email service SDK, template subscription or fallback delivery service. Your mail provider’s sending limits still apply.

## What counts

A browser keeps a random identifier, first and last visit times, visit count and last notification in local storage under `ws.visitor`. A gap of more than 30 minutes between page loads increments the count. A device change, private window or cleared storage can create a new identity. Counts approximate unique browsers.

- The browser requests one email per 24 hours, when the page is hidden or closed or after 60 visible seconds. It checks for recent sends in other tabs before claiming the slot.
- A report includes new or returning status, approximate location, network, IP, device, time on site, scroll depth, sections, visible projects, opened cases, clicks, referral origin and campaign tags. The browser omits arbitrary landing query parameters and form values. The server looks up public addresses with ipapi.co and falls back to GeoJS. Failed lookups still allow delivery.
- Known bots and automated browsers are skipped. Use the footer’s privacy controls or visit `/?owner=on` to suppress notifications in this browser. Undo with `/?owner=off`. These preferences need local storage.
- The server also suppresses repeat reports for the same IP and user agent per UTC day. Different browsers behind a shared gateway with the same user agent may be grouped. The default limits are four attempts per IP per hour and 250 daily across the site. In-memory limits reset on restart and at UTC midnight. Contact submissions have a separate allowance.

## Troubleshooting

The browser sends JSON to `POST /api/visit` with fetch keepalive. The server accepts at most 16 KiB, selects known fields, derives the subject and escapes the HTML. A 204 means accepted by SMTP or already reported. A 404 means disabled, 429 means throttled and 502 means SMTP failed. The browser releases the claim on an observed error for a later page load. A closed tab can miss the response and delivery is best effort.

Check the server startup flags and the browser’s `/config.js`. If every report shows the proxy address, check NGINX forwarding. Treat the reports as personal data and restrict mailbox access. For local debugging, `DEBUG_VISITOR_TRACKING=true` logs decisions in the console.
