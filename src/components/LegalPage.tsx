import { useEffect, type ReactNode } from "react";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { useLanguage } from "@/context/LanguageContext";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

const LegalPage = ({ title, sections }: { title: string; sections: LegalSection[] }) => {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = `${title} - Italica`;
  }, [title]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-6">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-light text-foreground mb-4">{title}</h1>
            <p className="text-muted-foreground">
              {t("Ostatnia aktualizacja: 28 grudnia 2026", "Last updated: 28 December 2026")}
            </p>
          </header>

          <div className="space-y-10">
            {sections.map(({ heading, body }) => (
              <section key={heading}>
                <h2 className="text-2xl font-light text-foreground mb-4">{heading}</h2>
                <div className="space-y-3 text-muted-foreground leading-relaxed [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1">
                  {body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LegalPage;
