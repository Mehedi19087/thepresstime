const LANG_STORAGE_KEY = "tpt-lang";
const SCRIPT_ID = "tpt-google-translate-script";

function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function getCookieDomainCandidates(hostname) {
  if (!hostname || hostname === "localhost" || /^(\d+\.){3}\d+$/.test(hostname)) {
    return [""];
  }
  const parts = hostname.split(".");
  if (parts.length >= 2) {
    return ["", `.${hostname}`, `.${parts.slice(-2).join(".")}`];
  }
  return ["", `.${hostname}`];
}

export function readGoogTransCookie(cookieString = isBrowser() ? document.cookie : "") {
  const match = String(cookieString || "").match(/(?:^|;\s*)googtrans=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export function isEnglishActive({
  cookieString = isBrowser() ? document.cookie : "",
  storedLang = isBrowser()
    ? (() => {
        try {
          return window.localStorage.getItem(LANG_STORAGE_KEY) || "";
        } catch {
          return "";
        }
      })()
    : "",
} = {}) {
  const cookieVal = readGoogTransCookie(cookieString);
  if (cookieVal === "/bn/en" || cookieVal === "/auto/en") return true;
  if (cookieVal === "/bn/bn") return false;
  return storedLang === "en";
}

export function setGoogTransCookie(value) {
  if (!isBrowser()) return;
  const host = window.location.hostname;
  for (const domain of getCookieDomainCandidates(host)) {
    const domainAttr = domain ? `; domain=${domain}` : "";
    document.cookie = `googtrans=${value}; path=/${domainAttr}; SameSite=Lax`;
  }
}

export function clearGoogTransCookie() {
  if (!isBrowser()) return;
  const host = window.location.hostname;
  for (const domain of getCookieDomainCandidates(host)) {
    const domainAttr = domain ? `; domain=${domain}` : "";
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}; SameSite=Lax`;
  }
}

function triggerComboLanguage(lang) {
  if (!isBrowser()) return false;
  const combo = document.querySelector(".goog-te-combo");
  if (!combo) return false;
  if (combo.value !== lang) {
    combo.value = lang;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    combo.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return true;
}

function waitAndTriggerCombo(lang, maxAttempts = 35, delayMs = 150) {
  if (!isBrowser()) return;
  let attempts = 0;
  const tick = () => {
    if (triggerComboLanguage(lang)) return;
    attempts += 1;
    if (attempts < maxAttempts) {
      window.setTimeout(tick, delayMs);
    }
  };
  tick();
}

export function loadGoogleTranslateScript() {
  if (!isBrowser()) return;
  if (window.location.pathname.startsWith("/admin")) return;

  const container = document.getElementById("google_translate_element");
  if (!container) return;

  window.__tptGoogleTranslateInit = () => {
    if (!window.google?.translate?.TranslateElement) return;
    if (container.childElementCount === 0) {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "bn",
          includedLanguages: "en,bn",
          autoDisplay: false,
        },
        "google_translate_element"
      );
    }
    if (isEnglishActive()) {
      waitAndTriggerCombo("en");
    }
  };

  if (window.google?.translate?.TranslateElement) {
    window.__tptGoogleTranslateInit();
    return;
  }

  if (document.getElementById(SCRIPT_ID)) {
    if (isEnglishActive()) {
      waitAndTriggerCombo("en");
    }
    return;
  }
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.src =
    "https://translate.google.com/translate_a/element.js?cb=__tptGoogleTranslateInit";
  script.async = true;
  document.head.appendChild(script);
}

export function ensureGoogleTranslateIfNeeded() {
  if (!isBrowser()) return false;
  if (window.location.pathname.startsWith("/admin")) return false;
  const active = isEnglishActive();
  if (active) {
    setGoogTransCookie("/bn/en");
    loadGoogleTranslateScript();
    waitAndTriggerCombo("en");
  }
  return active;
}

export function switchSiteLanguage(targetLang) {
  if (!isBrowser()) return;
  const next = targetLang === "en" ? "en" : "bn";
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }

  if (next === "en") {
    setGoogTransCookie("/bn/en");
    window.dispatchEvent(new CustomEvent("tpt:lang-change", { detail: "en" }));
    if (!triggerComboLanguage("en")) {
      loadGoogleTranslateScript();
      waitAndTriggerCombo("en");
    }
    return;
  }

  clearGoogTransCookie();
  window.dispatchEvent(new CustomEvent("tpt:lang-change", { detail: "bn" }));
  // Reload restores original React text nodes cleanly without Google Translate DOM artifacts.
  if (window.location.pathname === "/en") {
    window.location.assign("/");
  } else {
    window.location.reload();
  }
}
