# Visitor notifications

The site emails the owner about **unique visitors** through EmailJS. Code: `src/tracking/visitor.ts` and `src/tracking/engagement.ts`.

## Rules

| Situation | Email? |
|---|---|
| First visit from a browser | Yes — **New visitor** |
| Same browser again within 24 hours of the last email | No |
| Same browser on a later day | Yes — **Returning visitor · Nth visit**, with the first-seen date |
| Browser opted out with `?owner=on` (undo with `?owner=off`) | Never |
| Headless browsers, crawlers, link-preview bots | Never |
| `ENABLE_VISITOR_TRACKING` not `true`, or EmailJS keys missing | Never |

A *visit* is counted after 30 minutes away. Identity is a random id in `localStorage` (`ws.visitor`), so a person on two devices, or in a private window, counts as two visitors.

The email is sent when the visitor **leaves** (tab hidden or closed) or after **60 seconds** of viewing, whichever comes first, so it can report what they looked at. The request uses `fetch(..., { keepalive: true })` so it completes after the tab closes.

Geolocation tries `ipapi.co`, then `get.geojs.io` if the first is rate-limited or blocked.

## Template parameters

Every parameter the previous version sent is still sent, so the existing EmailJS template keeps working without changes.

New parameters:

| Parameter | Example |
|---|---|
| `email_subject` | `New visitor · Hamilton, NZ · Two Degrees Mobile Limited` |
| `visitor_status` | `New visitor` / `Returning visitor · 3rd visit` |
| `visitor_is_new` | `yes` / `no` |
| `visitor_id` | `3f9c2a1b` (first 8 characters) |
| `visit_number` | `3` |
| `first_seen` | `2 Dec 2026, 9:08 pm` (NZ time) |
| `visitor_country_name` | `New Zealand` |
| `visitor_org`, `visitor_company` | Same as `visitor_isp` |
| `geo_source` | `ipapi.co` / `geojs.io` / `none` |
| `engagement_summary` | `2m 14s on site · scrolled 81% · 1 case study opened` |
| `time_on_site` | `2m 14s` |
| `max_scroll` | `81%` |
| `sections_viewed` | `hero, work, method, about, contact` |
| `projects_viewed` | `msfs-pm-claude, raceday` |
| `projects_opened` | `raceday` |
| `links_clicked` | `github, email, raceday:Live site` |
| `send_trigger` | `left the page` / `still browsing after 60s` |

## Fixing the blank in the subject line

Emails arrived as "New Portfolio Visitor from ␣ at Hamilton": the template's subject uses a variable the site never sent. In the EmailJS dashboard, open the visitor template and set **Subject** to:

```
{{email_subject}}
```

## Suggested template body

Paste into the template's HTML editor (Content → Edit content → `</>`):

```html
<div style="font-family:Arial,sans-serif;background:#0b0b0e;color:#e9e9ec;padding:24px">
  <p style="color:#ffb400;font-size:12px;letter-spacing:2px;margin:0">{{visitor_status}}</p>
  <h2 style="margin:6px 0 4px">{{visitor_city}}, {{visitor_country_name}}</h2>
  <p style="color:#a3a3ad;margin:0 0 18px">{{visitor_org}} · {{visitor_device_type}} · {{visitor_browser}} on {{visitor_os}}</p>

  <p style="font-size:16px;margin:0 0 6px"><b>{{engagement_summary}}</b></p>
  <table style="font-size:13px;color:#c9c9cf;border-collapse:collapse">
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Case studies opened</td><td>{{projects_opened}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Projects scrolled past</td><td>{{projects_viewed}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Sections</td><td>{{sections_viewed}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Links clicked</td><td>{{links_clicked}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Came from</td><td>{{visitor_referrer}} {{visitor_utm_source}} {{visitor_utm_campaign}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Visit</td><td>#{{visit_number}} · first seen {{first_seen}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">Time</td><td>{{visit_timestamp}}</td></tr>
    <tr><td style="padding:3px 12px 3px 0;color:#77777f">IP</td><td>{{visitor_ip}} ({{geo_source}})</td></tr>
  </table>
  <p style="color:#55555c;font-size:11px;margin-top:18px">{{visitor_user_agent}} · sent because the visitor {{send_trigger}}</p>
</div>
```

## Limits worth knowing

- EmailJS's free plan allows about 200 emails a month, shared with the contact form. One email per visitor per day keeps well inside that for a personal site.
- Privacy extensions can block `ipapi.co`, `get.geojs.io` or `api.emailjs.com`; those visits are not reported. A small server-side endpoint in the existing container would remove that gap (see the redesign notes).
- Mobile-network locations are approximate: carriers route through regional gateways.
