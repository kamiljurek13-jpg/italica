export type Consent = "granted" | "denied";

// Renamed when PostHog joined: an earlier yes covered Amplitude only, so it is asked for again.
const STORAGE_KEY = "italica_consent_v2";
const OLD_STORAGE_KEY = "italica_consent";

// null means the visitor has not been asked yet. Analytics stays off then.
export const loadConsent = (): Consent | null => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "granted" || value === "denied") return value;
    // An earlier refusal still holds.
    return localStorage.getItem(OLD_STORAGE_KEY) === "denied" ? "denied" : null;
  } catch {
    return null;
  }
};

export const saveConsent = (consent: Consent) => {
  try {
    localStorage.setItem(STORAGE_KEY, consent);
  } catch {
    // The choice then lasts only until the page is reloaded.
  }
};
