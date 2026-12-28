import { createContext, useContext, useState, type ReactNode } from "react";
import { loadConsent, saveConsent, type Consent } from "@/lib/consent";
import { startAnalytics, stopAnalytics } from "@/lib/analytics";

interface ConsentContextValue {
  isAsking: boolean;
  choose: (consent: Consent) => void;
  askAgain: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export const ConsentProvider = ({ children }: { children: ReactNode }) => {
  const [isAsking, setIsAsking] = useState(() => loadConsent() === null);

  const choose = (consent: Consent) => {
    saveConsent(consent);
    setIsAsking(false);
    if (consent === "granted") startAnalytics();
    else stopAnalytics();
  };

  return (
    <ConsentContext.Provider value={{ isAsking, choose, askAgain: () => setIsAsking(true) }}>
      {children}
    </ConsentContext.Provider>
  );
};

export const useConsent = () => {
  const context = useContext(ConsentContext);
  if (!context) throw new Error("useConsent must be used within ConsentProvider");
  return context;
};
