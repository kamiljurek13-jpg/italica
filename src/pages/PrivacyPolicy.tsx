import { useEffect } from "react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import EducationalNotice from "../components/EducationalNotice";
import { useLanguage } from "@/context/LanguageContext";

const PrivacyPolicy = () => {
  const { t } = useLanguage();
  useEffect(() => {
    document.title = `${t("Polityka prywatności", "Privacy Policy")} - Italica`;
  }, [t]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-6">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-light text-foreground mb-4">{t("Polityka prywatności", "Privacy Policy")}</h1>
            <p className="text-muted-foreground">{t("Ostatnia aktualizacja: 15 stycznia 2024", "Last updated: 15 January 2024")}</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Wprowadzenie", "Introduction")}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t("W Italica S.r.l. szanujemy Twoją prywatność i jesteśmy zobowiązani do ochrony Twoich danych osobowych. Niniejsza Polityka prywatności wyjaśnia, w jaki sposób zbieramy, wykorzystujemy, ujawniamy i chronimy Twoje informacje, gdy odwiedzasz naszą stronę, dokonujesz zakupu lub korzystasz z naszych usług.", "At Italica S.r.l. we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose and protect your information when you visit our website, make a purchase or use our services.")}
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Zbierane informacje", "Information we collect")}</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">{t("Dane osobowe", "Personal data")}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("Możemy zbierać dane osobowe, które nam przekazujesz, w tym:", "We may collect personal data that you give us, including:")}
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                    <li>{t("Imię i nazwisko, adres e-mail oraz dane kontaktowe", "Name, e-mail address and contact details")}</li>
                    <li>{t("Adresy do faktury i dostawy", "Billing and delivery addresses")}</li>
                    <li>{t("Dane płatności (przetwarzane bezpiecznie przez zewnętrznych dostawców)", "Payment details (processed securely by third-party providers)")}</li>
                    <li>{t("Preferencje konta i ustawienia komunikacji", "Account preferences and communication settings")}</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">{t("Kontakt", "Contact")}</h2>
              <EducationalNotice className="text-base" />
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
