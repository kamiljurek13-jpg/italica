import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import LanguageSwitch from "@/components/LanguageSwitch";
import { useLanguage } from "@/context/LanguageContext";

const CheckoutHeader = () => {
  const { t } = useLanguage();
  return (
    <header className="w-full bg-background border-b border-muted-foreground/20">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="relative flex items-center justify-between">
          {/* Left side - Continue Shopping and language */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link 
              to="/" 
              className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="text-sm font-light hidden sm:inline">{t("Kontynuuj zakupy", "Continue shopping")}</span>
            </Link>
            <LanguageSwitch />
          </div>

          {/* Center - Logo - Absolutely positioned to ensure perfect centering */}
          <Link to="/" className="absolute left-1/2 transform -translate-x-1/2">
            <span className="text-lg tracking-[0.2em] sm:text-xl sm:tracking-[0.3em] font-light text-foreground">ITALICA</span>
          </Link>

          {/* Right side - Support */}
          <div className="text-sm font-light text-foreground">
            {t("Pomoc", "Help")}
          </div>
        </div>
      </div>
    </header>
  );
};

export default CheckoutHeader;