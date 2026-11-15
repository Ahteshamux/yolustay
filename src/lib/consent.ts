/**
 * Cookie consent, for Google's EU User Consent Policy.
 *
 * Google requires consent before analytics or ad cookies are set for visitors
 * in the EEA, the UK and Switzerland. Everyone else is unaffected: Pakistan,
 * where nearly all guests are, has no such rule.
 *
 * Two layers, so a mistake in one never breaks compliance:
 *  - Google is told to default to "denied" for those countries
 *    (CONSENT_REGIONS). Google decides the country from the IP, so this holds
 *    whatever the browser says.
 *  - The banner asking for consent is shown when the device's time zone is
 *    European. A visitor wrongly shown it just gets a question; one wrongly
 *    not shown it stays on "denied", which is the safe side.
 */

/** EEA, UK and Switzerland, as ISO 3166-1 codes. */
export const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH",
];

export const CONSENT_KEY = "yolu_consent";
/** Fired by the footer's "Cookie settings" link to reopen the banner. */
export const OPEN_CONSENT_EVENT = "yolu:cookie-settings";
export const CONSENT_CHANGED_EVENT = "yolu:consent-changed";

export type ConsentChoice = "granted" | "denied";

export function storedConsent(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/** Saves the choice and tells Google straight away. */
export function saveConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Private mode: the choice still applies to this page view.
  }
  window.gtag?.("consent", "update", consentState(choice));
  clarityConsent(choice);
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: choice }));
}

/** Microsoft Clarity's own consent call. Does nothing when Clarity is off. */
export function clarityConsent(choice: ConsentChoice) {
  window.clarity?.("consentv2", { ad_Storage: choice, analytics_Storage: choice });
}

export function consentState(choice: ConsentChoice) {
  return {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  };
}

const EUROPEAN_ATLANTIC = [
  "Atlantic/Reykjavik", "Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores", "Atlantic/Faroe",
];

/** Whether to ask. Deliberately generous: asking too often is harmless. */
export function inConsentRegion() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    return zone.startsWith("Europe/") || EUROPEAN_ATLANTIC.includes(zone);
  } catch {
    return false;
  }
}
