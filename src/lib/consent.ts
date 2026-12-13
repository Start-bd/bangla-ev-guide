/**
 * Cookie consent state for Google Analytics (Consent Mode v2).
 *
 * Analytics storage is denied by default in the inline gtag bootstrap in
 * __root.tsx; it is only granted once the visitor accepts the cookie banner.
 * The choice is kept in localStorage so the banner is shown once.
 */
export const CONSENT_STORAGE_KEY = "banglaev-cookie-consent";
export const CONSENT_RESET_EVENT = "banglaev:cookie-consent-reset";

export type ConsentChoice = "granted" | "denied";

type Gtag = (...args: unknown[]) => void;

/**
 * Inline script run in <head> before gtag.js config, so no analytics cookies
 * are written until consent is known. Re-applies a previously saved choice.
 */
export const GTAG_BOOTSTRAP = [
  "window.dataLayer = window.dataLayer || [];",
  "function gtag(){dataLayer.push(arguments);}",
  "gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});",
  `try{if(localStorage.getItem('${CONSENT_STORAGE_KEY}')==='granted'){gtag('consent','update',{analytics_storage:'granted'});}}catch(e){}`,
  "gtag('js', new Date());",
  "gtag('config', 'G-HQRD29M3GS');",
].join("");

/**
 * Inline script that injects gtag.js after the window "load" event (plus a short
 * idle delay), so analytics never delays the page's own rendering or scripts.
 */
export const GTAG_DEFERRED_LOADER = [
  "(function(){",
  "function l(){var s=document.createElement('script');s.async=true;",
  "s.src='https://www.googletagmanager.com/gtag/js?id=G-HQRD29M3GS';document.head.appendChild(s);}",
  "function d(){if('requestIdleCallback' in window){requestIdleCallback(l,{timeout:3000});}else{setTimeout(l,1500);}}",
  "if(document.readyState==='complete'){d();}else{window.addEventListener('load',d,{once:true});}",
  "})();",
].join("");

export function readConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    /* storage unavailable — choice applies to this page view only */
  }
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("consent", "update", { analytics_storage: choice });
}

/** Forget the saved choice and show the banner again (footer "Cookie settings"). */
export function resetConsent() {
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(CONSENT_RESET_EVENT));
}
