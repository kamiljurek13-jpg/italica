import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import AboutSidebar from "../../components/about/AboutSidebar";
import { useLanguage } from "@/context/LanguageContext";

const Sustainability = () => {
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
          title={t("Zrównoważony rozwój", "Sustainability")}
          subtitle={t("Tworzymy piękną bieliznę, dbając o naszą planetę dla przyszłych pokoleń", "We make beautiful lingerie while caring for our planet for generations to come")}
        />
        
        <ContentSection title={t("Nasze zobowiązanie ekologiczne", "Our environmental commitment")}>
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div className="space-y-6">
              <h3 className="text-xl font-light text-foreground">{t("Etyczne pozyskiwanie surowców", "Ethical sourcing")}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t("Współpracujemy wyłącznie z włoskimi i europejskimi przędzalniami, które podzielają nasze zaangażowanie w etyczne praktyki. Każda tkanina w naszej kolekcji — od koronki Leavers po jedwab z morwy — jest pozyskiwana odpowiedzialnie, z pełną przejrzystością łańcucha dostaw.", "We work only with Italian and European mills that share our commitment to ethical practice. Every fabric in our collection, from Leavers lace to mulberry silk, is sourced responsibly with a fully transparent supply chain.")}
              </p>
            </div>
            <div className="space-y-6">
              <h3 className="text-xl font-light text-foreground">{t("Ekologiczne materiały", "Sustainable materials")}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t("Ponad 60% naszych tkanin pochodzi z certyfikowanych zrównoważonych źródeł. Stawiamy na bawełnę organiczną, koronkę z recyklingu i jedwab z certyfikatem ekologicznym, minimalizując wpływ na środowisko przy zachowaniu najwyższych standardów jakości.", "More than 60% of our fabrics come from certified sustainable sources. We choose organic cotton, recycled lace and certified silk, keeping our environmental impact low without compromising on quality.")}
              </p>
            </div>
          </div>

          <div className="bg-muted/10 rounded-lg p-8">
            <h3 className="text-2xl font-light text-foreground mb-6">{t("Nasze cele", "Our goals")}</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <div className="text-3xl font-light text-primary mb-2">100%</div>
                <p className="text-sm text-muted-foreground">{t("Neutralność węglowa do 2026 roku", "Carbon neutral by 2026")}</p>
              </div>
              <div>
                <div className="text-3xl font-light text-primary mb-2">90%</div>
                <p className="text-sm text-muted-foreground">{t("Opakowania z materiałów z recyklingu", "Packaging made from recycled materials")}</p>
              </div>
              <div>
                <div className="text-3xl font-light text-primary mb-2">{t("Zero", "Zero")}</div>
                <p className="text-sm text-muted-foreground">{t("Polityka zerowych odpadów na wysypiska", "Nothing sent to landfill")}</p>
              </div>
            </div>
          </div>
        </ContentSection>

        <ContentSection title={t("Gospodarka o obiegu zamkniętym", "Circular economy")}>
          <div className="space-y-8">
            <p className="text-lg text-muted-foreground leading-relaxed">
              {t("Wierzymy w tworzenie bielizny, która trwa — rzeczy, które będziesz cenić przez lata, nie sezony.", "We believe in lingerie that lasts: pieces you will treasure for years, not seasons.")}
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">{t("Dożywotnia opieka", "Lifetime care")}</h3>
                <p className="text-muted-foreground">
                  {t("Każda rzecz objęta jest dożywotnią gwarancją opieki, w tym profesjonalnymi naprawami i renowacją w naszym mediolańskim atelier.", "Every piece comes with a lifetime care guarantee, including professional repair and restoration in our Milan atelier.")}
                </p>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">{t("Program zwrotu", "Take-back programme")}</h3>
                <p className="text-muted-foreground">
                  {t("Kiedy będziesz gotowa na coś nowego, odbierzemy Twoje produkty Italica i poddamy je recyklingowi na potrzeby przyszłych kolekcji.", "When you are ready for something new, we will take back your Italica pieces and recycle them into future collections.")}
                </p>
              </div>
            </div>
          </div>
        </ContentSection>

        <ContentSection title={t("Certyfikaty i partnerstwa", "Certifications and partnerships")}>
          <div className="space-y-8">
            <p className="text-muted-foreground leading-relaxed">
              {t("Nasze zaangażowanie w zrównoważony rozwój jest weryfikowane przez partnerstwa z wiodącymi organizacjami i certyfikaty, które rozliczają nas z najwyższych standardów.", "Our commitment to sustainability is verified through partnerships with leading organisations and certifications that hold us to the highest standards.")}
            </p>
            
            <div className="grid md:grid-cols-4 gap-8 items-center">
              <div className="h-16 w-32 bg-muted/10 rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground">OEKO-TEX</span>
              </div>
              <div className="h-16 w-32 bg-muted/10 rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground">B Corp</span>
              </div>
              <div className="h-16 w-32 bg-muted/10 rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground">GOTS</span>
              </div>
              <div className="h-16 w-32 bg-muted/10 rounded-lg flex items-center justify-center">
                <span className="text-xs text-muted-foreground">Fair Trade</span>
              </div>
            </div>
          </div>
        </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default Sustainability;
