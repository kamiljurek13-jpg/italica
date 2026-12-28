import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

const LanguageSwitch = ({ className }: { className?: string }) => {
  const { lang, toggleLang } = useLanguage();
  const option = (code: "pl" | "en") =>
    cn(lang === code ? "text-foreground underline underline-offset-4" : "text-foreground/40");

  return (
    <button
      type="button"
      onClick={toggleLang}
      className={cn("px-1 py-2 text-xs font-medium whitespace-nowrap hover:opacity-70 transition-opacity", className)}
      aria-label={lang === "pl" ? "Switch to English" : "Przełącz na polski"}
    >
      <span className={option("pl")}>PL</span>
      <span className="text-foreground/30"> / </span>
      <span className={option("en")}>EN</span>
    </button>
  );
};

export default LanguageSwitch;
