import EducationalNotice from "@/components/EducationalNotice";
import { useLanguage } from "@/context/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();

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
        <div className="flex justify-center md:justify-end space-x-6">
          <a href="/privacy-policy" className="text-sm font-light text-black hover:text-black/70 transition-colors">
            {t("Polityka prywatności", "Privacy Policy")}
          </a>
          <a href="/terms-of-service" className="text-sm font-light text-black hover:text-black/70 transition-colors">
            {t("Regulamin", "Terms of Service")}
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
