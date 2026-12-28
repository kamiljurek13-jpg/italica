import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import AboutSidebar from "../../components/about/AboutSidebar";
import EducationalNotice from "../../components/EducationalNotice";
import { useLanguage } from "@/context/LanguageContext";

const StoreLocator = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>

        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
          <PageHeader
            title={t("Znajdź salon", "Find a store")}
            subtitle={t("Italica nie ma żadnych salonów", "Italica has no stores")}
          />

          <ContentSection>
            <EducationalNotice />
          </ContentSection>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default StoreLocator;
