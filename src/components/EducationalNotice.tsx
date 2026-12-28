import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

const EducationalNotice = ({ className }: { className?: string }) => {
  const { t } = useLanguage();
  const strong = "font-medium text-foreground";

  return (
    <div className={cn("text-sm font-light text-muted-foreground leading-relaxed space-y-2", className)}>
      <p>
        {t(
          "To projekt edukacyjny, który powstał po to, by rozwijać konwersacyjne wyszukiwanie AI.",
          "This is an educational project built to develop conversational AI search.",
        )}
      </p>
      <p>
        {t(
          <><strong className={strong}>NIE</strong> prowadzę sprzedaży i nie mam żadnej z pokazanych tu rzeczy.</>,
          <>I do <strong className={strong}>NOT</strong> sell anything, and I do not have any of the clothing shown here.</>,
        )}
      </p>
    </div>
  );
};

export default EducationalNotice;
