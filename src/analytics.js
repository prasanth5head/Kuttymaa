// Privacy-conscious Google Analytics 4 (GA4) engine for Kuttymaa SPA

const CONSENT_STORAGE_KEY = "kuttymaa_ga_consent";
const BLOCKED_PARAM_KEYS = /(password|pin|token|secret|note|content|message|phone|email|address|text)/i;

const sessionEvents = [];
const listeners = new Set();
let lastPageKey = "";
let lastPageTime = 0;

function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore subscriber errors
    }
  });
}

export function getMeasurementId() {
  if (typeof window === "undefined") return "";
  try {
    const fromWindow = window.__GA4_MEASUREMENT_ID__ || "";
    const fromEnv = import.meta.env?.VITE_GA_MEASUREMENT_ID || "";
    const candidate = (fromWindow || fromEnv || "").trim();
    if (
      candidate &&
      candidate.startsWith("G-") &&
      !candidate.startsWith("%VITE_") &&
      !candidate.includes("REPLACE_WITH_YOUR")
    ) {
      return candidate;
    }
    return "";
  } catch {
    return "";
  }
}

export function getAnalyticsConsent() {
  if (typeof window === "undefined") return "granted";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return val === "declined" ? "declined" : "granted";
  } catch {
    return "granted";
  }
}

export function isLocalEnvironment() {
  if (typeof window === "undefined") return false;
  return /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname);
}

export function isEnabled() {
  if (typeof window === "undefined") return false;
  const id = getMeasurementId();
  return Boolean(id && getAnalyticsConsent() === "granted");
}

function ensureGtagInitialized() {
  if (typeof window === "undefined") return false;
  const id = getMeasurementId();
  if (!id || getAnalyticsConsent() !== "granted") return false;

  window[`ga-disable-${id}`] = false;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  if (!document.querySelector(`script[data-ga4-id="${id}"]`)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.setAttribute("data-ga4-id", id);
    script.onload = () => {
      window.__GA4_SCRIPT_LOADED__ = true;
      window.__GA4_SCRIPT_ERROR__ = false;
      notifyListeners();
    };
    script.onerror = () => {
      window.__GA4_SCRIPT_ERROR__ = true;
      notifyListeners();
    };
    document.head.appendChild(script);
  }

  if (!window.__GA4_INITIALIZED__) {
    const isLocal = isLocalEnvironment();
    window.gtag("js", new Date());
    window.gtag("config", id, {
      send_page_view: false,
      anonymize_ip: true,
      transport_type: "beacon",
      debug_mode: isLocal || Boolean(import.meta.env?.DEV),
      traffic_type: isLocal || import.meta.env?.DEV ? "internal" : "production",
    });
    window.__GA4_INITIALIZED__ = true;
  }

  return true;
}

export function setAnalyticsConsent(status) {
  if (typeof window === "undefined") return;
  const normalized = status === "declined" ? "declined" : "granted";
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, normalized);
  } catch {
    // ignore storage errors
  }

  const id = getMeasurementId();
  if (id) {
    window[`ga-disable-${id}`] = normalized === "declined";
  }

  if (normalized === "granted") {
    ensureGtagInitialized();
  }
  notifyListeners();
}

function sanitizeParams(params = {}) {
  const safe = {};
  Object.entries(params).forEach(([key, value]) => {
    if (BLOCKED_PARAM_KEYS.test(key)) return;
    if (value === undefined || value === null) return;
    if (typeof value === "string") {
      safe[key] = value.slice(0, 100);
    } else if (typeof value === "number" || typeof value === "boolean") {
      safe[key] = value;
    }
  });
  return safe;
}

function recordLocalEvent(name, params) {
  sessionEvents.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    params,
    timestamp: new Date().toISOString(),
    dispatchedToGtag: isEnabled(),
  });
  if (sessionEvents.length > 60) {
    sessionEvents.length = 60;
  }
  notifyListeners();
}

export function trackPageView(customPath, customTitle) {
  if (typeof window === "undefined") return;
  const pagePath =
    customPath ||
    window.location.pathname + window.location.search + window.location.hash;
  const pageTitle = customTitle || document.title || "Kuttymaa";
  const now = Date.now();

  // Deduplicate StrictMode double-mounts or duplicate history hooks within 350ms
  if (pagePath === lastPageKey && now - lastPageTime < 350) {
    return;
  }
  lastPageKey = pagePath;
  lastPageTime = now;

  const payload = {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: window.location.href,
    environment: import.meta.env?.DEV || isLocalEnvironment() ? "development" : "production",
  };

  if (ensureGtagInitialized() && window.gtag) {
    window.gtag("event", "page_view", payload);
  }
  recordLocalEvent("page_view", payload);
}

export function trackEvent(name, params = {}) {
  if (typeof window === "undefined" || !name) return;
  const safeParams = sanitizeParams(params);
  if (ensureGtagInitialized() && window.gtag) {
    window.gtag("event", name, safeParams);
  }
  recordLocalEvent(name, safeParams);
}

export function getSessionEvents() {
  return [...sessionEvents];
}

export function getAnalyticsStatus() {
  const measurementId = getMeasurementId();
  const consent = getAnalyticsConsent();
  const isDev = Boolean(import.meta.env?.DEV) || isLocalEnvironment();
  const scriptLoaded = typeof window !== "undefined" ? Boolean(window.__GA4_SCRIPT_LOADED__) : false;
  const scriptError = typeof window !== "undefined" ? Boolean(window.__GA4_SCRIPT_ERROR__) : false;
  const initialized = typeof window !== "undefined" ? Boolean(window.__GA4_INITIALIZED__) : false;

  return {
    measurementId,
    configured: Boolean(measurementId),
    consent,
    enabled: isEnabled(),
    environment: isDev ? "development (internal)" : "production",
    initialized,
    scriptStatus: !measurementId
      ? "not_configured"
      : consent === "declined"
      ? "opted_out"
      : scriptError
      ? "blocked_or_offline"
      : scriptLoaded
      ? "loaded"
      : "loading",
    pageViewsInSession: sessionEvents.filter((e) => e.name === "page_view").length,
    totalEventsInSession: sessionEvents.length,
  };
}

export function subscribeAnalytics(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export default {
  isEnabled,
  trackPageView,
  trackEvent,
  getMeasurementId,
  getAnalyticsConsent,
  setAnalyticsConsent,
  getSessionEvents,
  getAnalyticsStatus,
  subscribeAnalytics,
};
