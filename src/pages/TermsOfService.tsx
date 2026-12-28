import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { useLanguage } from "@/context/LanguageContext";

const PL: LegalSection[] = [
  {
    heading: "Czym jest ta strona",
    body: <p>Italica to projekt edukacyjny, który powstał po to, by rozwijać konwersacyjne wyszukiwanie AI. Wygląda jak sklep z bielizną, ale sklepem nie jest.</p>,
  },
  {
    heading: "Nic tu nie kupisz",
    body: (
      <>
        <p><strong>Nie prowadzę sprzedaży i nie mam żadnej z pokazanych tu rzeczy.</strong></p>
        <p>Ceny, koszyk, kasa i zamówienia to wyłącznie demonstracja. Żadne zamówienie nie jest przyjmowane ani opłacane, niczego nie wysyłam, więc nie ma też zwrotów. Nie wpisuj prawdziwych danych, a zwłaszcza danych karty płatniczej.</p>
      </>
    ),
  },
  {
    heading: "Treści są przykładowe",
    body: (
      <>
        <p>Historia marki, dostawy, zwroty, gwarancje, certyfikaty i podobne informacje na innych podstronach są zmyślone.</p>
        <p>Zdjęcia i dane o produktach pochodzą ze zbioru z serwisu Kaggle z ofertą marki Victoria's Secret. Polskie nazwy, opisy i ceny wygenerował na tej podstawie model Claude, więc nie są to informacje od producenta.</p>
        <p>Służą wyłącznie do testowania wyszukiwania, podobnie jak oceny i opinie. Italica nie jest powiązana z Victoria's Secret ani z żadną inną marką, a prawa do zdjęć i nazw marek należą do ich właścicieli.</p>
      </>
    ),
  },
  {
    heading: "Doradca AI",
    body: (
      <>
        <p>Rozmowę w Doradcy Prezentów prowadzi Claude, model AI firmy Anthropic. Odpowiedzi powstają automatycznie i mogą być błędne, więc nie traktuj ich jako porady ani obietnicy.</p>
        <p>Nie wpisuj w czacie danych osobowych ani wrażliwych. Liczba wiadomości na godzinę jest ograniczona.</p>
      </>
    ),
  },
  {
    heading: "Bez kont i bez gwarancji",
    body: <p>Nie ma kont użytkowników ani logowania. Strona działa „tak jak jest”: może zawierać błędy, zmieniać się albo przestać działać w dowolnej chwili.</p>,
  },
  {
    heading: "Prywatność",
    body: <p>To, jakie dane są przetwarzane, opisuje <a href="/privacy-policy">Polityka prywatności</a>.</p>,
  },
];

const EN: LegalSection[] = [
  {
    heading: "What this site is",
    body: <p>Italica is an educational project built to develop conversational AI search. It looks like a lingerie shop, but it is not one.</p>,
  },
  {
    heading: "You cannot buy anything here",
    body: (
      <>
        <p><strong>I do not sell anything, and I do not have any of the items shown here.</strong></p>
        <p>Prices, the shopping bag, checkout and orders are only a demonstration. No order is accepted or paid for, nothing is shipped, and so there are no returns. Do not enter real data, especially payment card details.</p>
      </>
    ),
  },
  {
    heading: "The content is sample content",
    body: (
      <>
        <p>The brand story, delivery, returns, guarantees, certifications and similar information on other pages are made up.</p>
        <p>Product photos and data come from a dataset on Kaggle covering Victoria's Secret products. The Polish names, descriptions and prices were generated from it by the Claude model, so they are not information from the manufacturer.</p>
        <p>They serve only to test search, as do the ratings and reviews. Italica is not affiliated with Victoria's Secret or any other brand, and the rights to the photos and brand names belong to their owners.</p>
      </>
    ),
  },
  {
    heading: "The AI advisor",
    body: (
      <>
        <p>The conversation in the Gift Advisor is run by Claude, an AI model made by Anthropic. Replies are generated automatically and can be wrong, so do not treat them as advice or a promise.</p>
        <p>Do not type personal or sensitive information into the chat. The number of messages per hour is limited.</p>
      </>
    ),
  },
  {
    heading: "No accounts, no warranty",
    body: <p>There are no user accounts and no sign-in. The site is provided as it is: it may contain mistakes, change or stop working at any time.</p>,
  },
  {
    heading: "Privacy",
    body: <p>The <a href="/privacy-policy">Privacy Policy</a> describes what data is processed.</p>,
  },
];

const TermsOfService = () => {
  const { t } = useLanguage();
  return <LegalPage title={t("Regulamin", "Terms of Use")} sections={t(PL, EN)} />;
};

export default TermsOfService;
