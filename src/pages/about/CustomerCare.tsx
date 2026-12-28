import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/ui/accordion";
import AboutSidebar from "../../components/about/AboutSidebar";
import EducationalNotice from "../../components/EducationalNotice";
import { useLanguage } from "@/context/LanguageContext";

const CustomerCare = () => {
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
          title={t("Obsługa klienta", "Customer care")}
          subtitle={t("Jesteśmy tu, żeby pomóc Ci we wszystkich sprawach związanych z bielizną", "We are here to help with anything to do with lingerie")}
        />
        
        <ContentSection title={t("Dane kontaktowe", "Contact details")}>
          <EducationalNotice />
        </ContentSection>

        <ContentSection title={t("Najczęstsze pytania", "Frequently asked questions")}>
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="shipping" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                {t("Jakie są opcje i czas dostawy?", "What are the delivery options and times?")}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("Oferujemy bezpłatną dostawę standardową (3-5 dni roboczych) dla zamówień powyżej 400 zł. Dostawa ekspresowa (1-2 dni) kosztuje 60 zł. Wszystkie zamówienia są pięknie zapakowane i wysyłane z naszego magazynu w Mediolanie.", "Standard delivery (3-5 working days) is free on orders over 400 zł. Express delivery (1-2 days) costs 60 zł. All orders are beautifully wrapped and shipped from our warehouse in Milan.")}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="returns" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                {t("Jaka jest Wasza polityka zwrotów i wymian?", "What is your returns and exchange policy?")}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("Przyjmujemy zwroty w ciągu 30 dni dla nieużywanych produktów z metkami i w oryginalnym opakowaniu. Ze względów higienicznych majtki i kombinezony nie podlegają zwrotowi (chyba że są wadliwe). Zwroty na terenie Europy są bezpłatne.", "We accept returns within 30 days for unworn items with tags, in their original packaging. For hygiene reasons briefs and bodysuits cannot be returned unless faulty. Returns within Europe are free.")}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="sizing" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                {t("Jak znaleźć swój idealny rozmiar?", "How do I find my perfect size?")}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("Odwiedź naszą Tabelę rozmiarów, gdzie znajdziesz szczegółowe instrukcje pomiarów i przelicznik między rozmiarami włoskimi, EU, UK i US. Nasz zespół obsługi klienta służy także indywidualną pomocą w doborze rozmiaru.", "Visit our size guide for detailed measuring instructions and a conversion chart between Italian, EU, UK and US sizes. Our customer care team also offers personal sizing help.")}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="care" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                {t("Jak pielęgnować bieliznę Italica?", "How do I care for Italica lingerie?")}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("Prać ręcznie w zimnej wodzie z delikatnym detergentem. Nie wybielać ani nie suszyć w suszarce. Suszyć płasko. Przechowywać w dołączonym jedwabnym woreczku. Szczegółowe instrukcje pielęgnacji znajdziesz na metce każdego produktu.", "Hand wash in cold water with a mild detergent. Do not bleach or tumble dry. Dry flat. Store in the silk pouch provided. You will find detailed care instructions on the label of every item.")}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="gift" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                {t("Czy oferujecie pakowanie prezentów?", "Do you offer gift wrapping?")}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("Tak! Wszystkie zamówienia Italica są dostarczane w naszym markowym opakowaniu prezentowym bez dodatkowych opłat. Oferujemy również ulepszenie do pudełka premium oraz spersonalizowane kartki przy zamówieniu.", "Yes! Every Italica order arrives in our signature gift packaging at no extra cost. You can also upgrade to a premium box and add a personalised card when ordering.")}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </ContentSection>

        <ContentSection title={t("Formularz kontaktowy", "Contact form")}>
          <div>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-light text-foreground">{t("Imię", "First name")}</label>
                  <Input className="rounded-none" placeholder={t("Wpisz swoje imię", "Enter your first name")} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-light text-foreground">{t("Nazwisko", "Last name")}</label>
                  <Input className="rounded-none" placeholder={t("Wpisz swoje nazwisko", "Enter your last name")} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-light text-foreground">{t("E-mail", "E-mail")}</label>
                <Input type="email" className="rounded-none" placeholder={t("Wpisz swój e-mail", "Enter your e-mail")} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-light text-foreground">{t("Numer zamówienia (opcjonalnie)", "Order number (optional)")}</label>
                <Input className="rounded-none" placeholder={t("Podaj numer zamówienia jeśli dotyczy", "Enter your order number if relevant")} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-light text-foreground">{t("W czym możemy Ci pomóc?", "How can we help?")}</label>
                <Textarea
                  className="rounded-none min-h-[120px]"
                  placeholder={t("Opisz szczegółowo swoje zapytanie", "Describe your question in detail")}
                />
              </div>

              <Button type="submit" className="w-full rounded-none">
                {t("Wyślij wiadomość", "Send message")}
              </Button>
            </form>
          </div>
        </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default CustomerCare;
