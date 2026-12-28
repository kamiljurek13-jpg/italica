import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { useLanguage } from "@/context/LanguageContext";

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noreferrer">{label}</a>
);

const CONTACT = "camilus2137@gmail.com";
const contactLink = <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;

const POLICIES = (
  <ul>
    <li>{ext("https://www.anthropic.com/legal/privacy", "Anthropic")}</li>
    <li>{ext("https://supabase.com/privacy", "Supabase")}</li>
    <li>{ext("https://vercel.com/legal/privacy-policy", "Vercel")}</li>
    <li>{ext("https://amplitude.com/privacy", "Amplitude")}</li>
    <li>{ext("https://policies.google.com/privacy", "Google")}</li>
  </ul>
);

const PL: LegalSection[] = [
  {
    heading: "W skrócie",
    body: <p>Italica to projekt edukacyjny. <strong>Niczego nie sprzedaję.</strong> Nie ma kont, logowania, zamówień ani płatności. Strona korzysta z AI firmy Anthropic, a za Twoją zgodą zbiera dane o tym, jak jest używana.</p>,
  },
  {
    heading: "Administrator danych i kontakt",
    body: (
      <>
        <p>Administratorem danych jestem ja, Kamil Jurek, autor tego projektu. W sprawach dotyczących danych napisz na {contactLink}.</p>
        <p>Możesz poprosić o dostęp do swoich danych, ich poprawienie, usunięcie lub ograniczenie przetwarzania. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.</p>
      </>
    ),
  },
  {
    heading: "Doradca prezentów i AI od Anthropic",
    body: (
      <>
        <p>Rozmowę z doradcą prowadzi Claude, model AI firmy Anthropic. Twoja wiadomość, wcześniejszy przebieg rozmowy i nazwy pokazanych produktów trafiają przez serwer strony do Anthropic, żeby powstała odpowiedź.</p>
        <p>Strona nie zapisuje rozmów na serwerze. Zostają w karcie przeglądarki do jej zamknięcia albo do kliknięcia „Zacznij od nowa”. Nie wpisuj w czacie danych osobowych ani wrażliwych.</p>
      </>
    ),
  },
  {
    heading: "Wyszukiwanie produktów",
    body: <p>Dopasowywanie produktów, także w wyszukiwarce w nagłówku, odbywa się w Supabase: model gte-small porównuje tekst zapytania z opisami produktów. Sama wyszukiwarka w nagłówku nie korzysta z Anthropic.</p>,
  },
  {
    heading: "Analityka: Amplitude",
    body: (
      <>
        <p>Analityka włącza się dopiero po kliknięciu „Akceptuję” w okienku o cookies. Zmienisz decyzję w każdej chwili przyciskiem „Ustawienia cookies” w stopce.</p>
        <p>Po zgodzie Amplitude (serwery w USA) dostaje informacje o tym, jak używasz strony:</p>
        <ul>
          <li>odwiedzane podstrony i to, skąd przychodzisz,</li>
          <li>kliknięcia w menu, wybrany nastrój, korzystanie z formularzy,</li>
          <li>frazy wpisane w wyszukiwarce w nagłówku, w całości,</li>
          <li>oglądane produkty, koszyk i udawane zamówienia (bez danych z formularza),</li>
          <li>w czacie z doradcą tylko numer i długość wiadomości, bez treści,</li>
          <li>urządzenie, przeglądarkę i przybliżoną lokalizację na podstawie adresu IP.</li>
        </ul>
        <p>Mniej więcej co dziesiąta sesja jest nagrywana jako odtworzenie tego, co działo się na ekranie. Tekst i pola formularzy są w nagraniach zamaskowane.</p>
      </>
    ),
  },
  {
    heading: "Analityka: PostHog (planowany)",
    body: <p>Docelowo analityka ma być podzielona między Amplitude i PostHog, żeby projekt nie był przywiązany do jednego narzędzia. Dziś PostHog nie jest podłączony i nie dostaje żadnych danych. Zanim zostanie włączony, opiszę tutaj, co do niego trafia.</p>,
  },
  {
    heading: "Hosting i czcionki",
    body: <p>Stronę hostuje Vercel, który widzi adres IP i zapisuje logi żądań. Czat używa adresu IP, żeby ograniczać liczbę wiadomości na godzinę. Czcionki są pobierane z serwerów Google.</p>,
  },
  {
    heading: "Co zostaje w Twojej przeglądarce",
    body: <p>Koszyk, wybrany język, decyzja o analityce, rozmowa z doradcą, identyfikator Amplitude (także w ciasteczku, tylko po zgodzie) i pliki strony zapisane po to, żeby ładowała się szybciej. Możesz to usunąć w ustawieniach przeglądarki.</p>,
  },
  {
    heading: "Formularze",
    body: <p>Formularze w kasie, obsłudze klienta i opiniach niczego nie wysyłają ani nie zapisują na serwerze. Mimo to nie wpisuj w nich prawdziwych danych, a zwłaszcza danych karty.</p>,
  },
  {
    heading: "Zasady dostawców",
    body: POLICIES,
  },
];

const EN: LegalSection[] = [
  {
    heading: "In short",
    body: <p>Italica is an educational project. <strong>I do not sell anything.</strong> There are no accounts, sign-in, orders or payments. The site uses AI from Anthropic and, with your consent, collects data about how it is used.</p>,
  },
  {
    heading: "Data controller and contact",
    body: (
      <>
        <p>I, Kamil Jurek, the author of this project, am the data controller. For anything about your data, write to {contactLink}.</p>
        <p>You can ask to access, correct or delete your data, or to restrict its processing. You can also lodge a complaint with the President of the Personal Data Protection Office in Poland.</p>
      </>
    ),
  },
  {
    heading: "Gift Advisor and Anthropic's AI",
    body: (
      <>
        <p>The conversation with the advisor is run by Claude, an AI model made by Anthropic. Your message, the earlier conversation and the names of the products shown are sent through the site's server to Anthropic to produce a reply.</p>
        <p>The site does not save conversations on the server. They stay in your browser tab until you close it or click "Start over". Do not type personal or sensitive information into the chat.</p>
      </>
    ),
  },
  {
    heading: "Product search",
    body: <p>Products are matched in Supabase, including in the header search: the gte-small model compares the text of the query with product descriptions. The header search itself does not use Anthropic.</p>,
  },
  {
    heading: "Analytics: Amplitude",
    body: (
      <>
        <p>Analytics starts only after you click "Accept" in the cookie pop-up. You can change your mind at any time with "Cookie settings" in the footer.</p>
        <p>Once you agree, Amplitude (servers in the USA) receives information about how you use the site:</p>
        <ul>
          <li>the pages you visit and where you came from,</li>
          <li>menu clicks, the mood you pick, use of forms,</li>
          <li>the phrases typed into the header search, in full,</li>
          <li>products viewed, the shopping bag and pretend orders (without the form data),</li>
          <li>for the advisor chat only the number and length of messages, not their content,</li>
          <li>your device, browser and approximate location based on your IP address.</li>
        </ul>
        <p>About one session in ten is recorded as a replay of what happened on screen. Text and form fields are masked in the recordings.</p>
      </>
    ),
  },
  {
    heading: "Analytics: PostHog (planned)",
    body: <p>Analytics is meant to be split between Amplitude and PostHog, so that the project is not tied to a single tool. PostHog is not connected today and receives no data. Before it is switched on, I will describe here what it gets.</p>,
  },
  {
    heading: "Hosting and fonts",
    body: <p>The site is hosted by Vercel, which sees your IP address and keeps request logs. The chat uses the IP address to limit the number of messages per hour. Fonts are loaded from Google's servers.</p>,
  },
  {
    heading: "What stays in your browser",
    body: <p>The shopping bag, your language, your analytics choice, the advisor conversation, an Amplitude identifier (also in a cookie, only if you agree) and site files saved so that it loads faster. You can delete them in your browser settings.</p>,
  },
  {
    heading: "Forms",
    body: <p>The checkout, customer care and review forms do not send or save anything on a server. Still, do not enter real data in them, especially card details.</p>,
  },
  {
    heading: "Providers' policies",
    body: POLICIES,
  },
];

const PrivacyPolicy = () => {
  const { t } = useLanguage();
  return <LegalPage title={t("Polityka prywatności", "Privacy Policy")} sections={t(PL, EN)} />;
};

export default PrivacyPolicy;
