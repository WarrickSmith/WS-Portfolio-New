// The Node server exposes only public flags and the public reCAPTCHA site key.
// Webpack's standalone design preview has no mail endpoints.
export const RECAPTCHA_SITE_KEY = window.__ENV?.RECAPTCHA_SITE_KEY ?? ''
export const DEBUG_VISITOR_TRACKING = window.__ENV?.DEBUG_VISITOR_TRACKING === true
export const ENABLE_VISITOR_TRACKING = window.__ENV?.ENABLE_VISITOR_TRACKING === true
