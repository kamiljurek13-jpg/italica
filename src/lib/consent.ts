export type Consent = "granted" | "denied";

const STORAGE_KEY = "italica_consent";

// null means the visitor has not been asked yet. Analytics stays off then.
export const loadConsent = (): Consent | null => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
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
