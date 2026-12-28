import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useConsent } from "@/context/ConsentContext";
import { useLanguage } from "@/context/LanguageContext";

const ConsentBanner = () => {
  const { isAsking, choose } = useConsent();
  const { t } = useLanguage();

  if (!isAsking) return null;

  // Both answers look the same on purpose: refusing has to be as easy as agreeing.
  const buttonClass = "flex-1 sm:flex-none rounded-none border-foreground font-light";

  // z-40 keeps the banner under the header's off-canvas panels.
  return (
    <div
      role="dialog"
      aria-labelledby="consent-title"
      className="fixed bottom-0 inset-x-0 z-40 sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-md bg-background border border-border shadow-lg p-5"
    >
      <h2 id="consent-title" className="text-base font-medium text-foreground mb-2">
        {t("Cookies i analityka", "Cookies and analytics")}
      </h2>
      <p className="text-sm font-light text-muted-foreground leading-relaxed mb-4">
        {t(
          "Za Twoją zgodą Amplitude (serwery w USA) i PostHog (serwery w UE) zapiszą ciasteczka i zbiorą dane o tym, jak używasz strony. PostHog nagra też część sesji z zamaskowanym tekstem. Bez zgody strona działa tak samo.",
          "With your consent, Amplitude (servers in the USA) and PostHog (servers in the EU) will set cookies and collect data about how you use the site. PostHog will also record some sessions with the text masked. Without it the site works the same.",
        )}{" "}
        <Link to="/privacy-policy" className="underline">
          {t("Polityka prywatności", "Privacy Policy")}
        </Link>
      </p>
      <div className="flex gap-2">
        <Button variant="outline" className={buttonClass} onClick={() => choose("denied")}>
          {t("Odrzucam", "Reject")}
        </Button>
        <Button variant="outline" className={buttonClass} onClick={() => choose("granted")}>
          {t("Akceptuję", "Accept")}
        </Button>
      </div>
    </div>
  );
};

export default ConsentBanner;
