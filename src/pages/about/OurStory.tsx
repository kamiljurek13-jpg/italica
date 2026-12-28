import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import ImageTextBlock from "../../components/about/ImageTextBlock";
import AboutSidebar from "../../components/about/AboutSidebar";
import { useLanguage } from "@/context/LanguageContext";

const OurStory = () => {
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
            title={t("Nasza historia", "Our story")}
            subtitle={t("Podróż pełna pasji, rzemiosła i włoskiej elegancji", "A journey of passion, craftsmanship and Italian elegance")}
          />
          
          <ContentSection>
            <ImageTextBlock
              image="/founders.png"
              imageAlt={t("Założyciele Italica", "Italica founders")}
              title={t("Narodziny w Mediolanie", "Born in Milan")}
              content={t("Italica powstała ze wspólnej wizji tworzenia luksusowej bielizny, która celebruje kobiecość poprzez włoskie rzemiosło. Nasi założyciele, połączeni pasją do wyjątkowych tkanin i ponadczasowego wzornictwa, osiedlili markę w sercu Mediolanu z misją tworzenia rzeczy, które sprawiają, że każda kobieta czuje się niezwykła.", "Italica grew out of a shared vision of luxury lingerie that celebrates femininity through Italian craftsmanship. Our founders, united by a passion for exceptional fabrics and timeless design, rooted the brand in the heart of Milan with a mission to create pieces that make every woman feel extraordinary.")}
              imagePosition="left"
            />
          </ContentSection>

          <ContentSection title={t("Nasze dziedzictwo", "Our heritage")}>
            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">{t("Włoskie rzemiosło", "Italian craftsmanship")}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t("Każdy element naszej kolekcji jest ręcznie tworzony przez doświadczonych rzemieślników w naszym mediolańskim atelier. Szanujemy tradycyjne włoskie techniki tkackie, łącząc je z nowoczesną innowacyjnością, by każda rzecz spełniała nasze rygorystyczne standardy jakości i piękna.", "Every piece in our collection is made by hand by experienced artisans in our Milan atelier. We honour traditional Italian weaving techniques and combine them with modern innovation, so that every piece meets our exacting standards of quality and beauty.")}
                </p>
              </div>
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">{t("Zrównoważony luksus", "Sustainable luxury")}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t("Wierzymy, że luksus i zrównoważony rozwój mogą pięknie współistnieć. Nasze zaangażowanie w etyczne pozyskiwanie tkanin, ekologiczne opakowania i odpowiedzialną produkcję sprawia, że każda rzecz, którą nosisz, przyczynia się do lepszej przyszłości.", "We believe luxury and sustainability can live beautifully together. Our commitment to ethically sourced fabrics, eco-friendly packaging and responsible production means that everything you wear contributes to a better future.")}
                </p>
              </div>
            </div>
          </ContentSection>

          <ContentSection title={t("Nasze wartości", "Our values")}>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">{t("Doskonałość", "Excellence")}</h3>
                <p className="text-muted-foreground">
                  {t("Dążymy do perfekcji w każdym ściegu — od pierwszego szkicu po ostatnie przymiarki.", "We pursue perfection in every stitch, from the first sketch to the final fitting.")}
                </p>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">{t("Zmysłowość", "Sensuality")}</h3>
                <p className="text-muted-foreground">
                  {t("Każda rzecz jest projektowana z myślą o celebrowaniu kobiecości i tworzeniu intymnej więzi między tkaniną a skórą.", "Every piece is designed to celebrate femininity and create an intimate bond between fabric and skin.")}
                </p>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">{t("Innowacja", "Innovation")}</h3>
                <p className="text-muted-foreground">
                  {t("Nieustannie rozwijamy nasze projekty i techniki, zachowując jednocześnie ponadczasowe włoskie tradycje estetyczne.", "We keep developing our designs and techniques while staying true to timeless Italian aesthetic traditions.")}
                </p>
              </div>
            </div>
          </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default OurStory;
