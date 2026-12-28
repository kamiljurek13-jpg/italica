import { useEffect } from "react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import EducationalNotice from "../components/EducationalNotice";
import { useLanguage } from "@/context/LanguageContext";

const TermsOfService = () => {
  const { t } = useLanguage();
  useEffect(() => {
    document.title = `${t("Regulamin", "Terms of Service")} - Italica`;
  }, [t]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-6">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-light text-foreground mb-4">{t("Regulamin", "Terms of Service")}</h1>
            <p className="text-muted-foreground">{t("Ostatnia aktualizacja: 15 stycznia 2024", "Last updated: 15 January 2024")}</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Akceptacja warunków", "Acceptance of terms")}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t("Korzystając z serwisu i usług Italica S.r.l., akceptujesz i zgadzasz się przestrzegać niniejszych warunków. Regulamin reguluje korzystanie z naszej strony, produktów i usług.", "By using the website and services of Italica S.r.l. you accept and agree to follow these terms. They govern your use of our website, products and services.")}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Zwroty i wymiana", "Returns and exchanges")}</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                {t("Zależy nam na Twojej pełnej satysfakcji. Zwroty i wymiana są przyjmowane w ciągu 30 dni od dostawy, pod warunkiem spełnienia poniższych warunków:", "We want you to be completely satisfied. Returns and exchanges are accepted within 30 days of delivery, provided that:")}
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>{t("Produkt musi być nieużywany, z metkami i w oryginalnym opakowaniu", "The item is unworn, with its tags and original packaging")}</li>
                <li>{t("Majtki i kombinezony nie podlegają zwrotowi ze względów higienicznych (chyba że są wadliwe)", "Briefs and bodysuits cannot be returned for hygiene reasons (unless faulty)")}</li>
                <li>{t("Zwrot towaru na terenie Europy jest bezpłatny", "Returns within Europe are free")}</li>
                <li>{t("Zwrot należności zostanie dokonany na pierwotną metodę płatności", "Refunds go to the original payment method")}</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Prawo właściwe", "Governing law")}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t("Niniejsze warunki podlegają prawu włoskiemu i są zgodnie z nim interpretowane. Nieodwołalnie poddajesz się wyłącznej jurysdykcji sądów w Mediolanie.", "These terms are governed by and construed under Italian law. You irrevocably submit to the exclusive jurisdiction of the courts of Milan.")}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Dane kontaktowe", "Contact details")}</h2>
              <EducationalNotice className="text-base" />
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TermsOfService;
