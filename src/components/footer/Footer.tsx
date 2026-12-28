import EducationalNotice from "@/components/EducationalNotice";
import { useLanguage } from "@/context/LanguageContext";
import { useConsent } from "@/context/ConsentContext";

const Footer = () => {
  const { t } = useLanguage();
  const { askAgain } = useConsent();

  return (
    <footer className="w-full bg-white text-black pt-8 pb-2 px-6 border-t border-[#e5e5e5] mt-48">
      <div className="">
        <div className="mb-8">
          <span className="text-xl tracking-[0.3em] font-light text-black mb-4 block">ITALICA</span>
          <EducationalNotice className="max-w-md" />
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-[#e5e5e5] -mx-6 px-6 pt-2">
        <div className="flex flex-wrap justify-center md:justify-end gap-x-6">
          <button type="button" onClick={askAgain} className="text-sm font-light text-black hover:text-black/70 transition-colors">
            {t("Ustawienia cookies", "Cookie settings")}
          </button>
          <a href="/privacy-policy" className="text-sm font-light text-black hover:text-black/70 transition-colors">
            {t("Polityka prywatności", "Privacy Policy")}
          </a>
          <a href="/terms-of-service" className="text-sm font-light text-black hover:text-black/70 transition-colors">
            {t("Regulamin", "Terms of Use")}
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
