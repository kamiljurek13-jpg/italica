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
    <li>{ext("https://openai.com/policies/privacy-policy/", "OpenAI")}</li>
    <li>{ext("https://supabase.com/privacy", "Supabase")}</li>
    <li>{ext("https://vercel.com/legal/privacy-policy", "Vercel")}</li>
    <li>{ext("https://amplitude.com/privacy", "Amplitude")}</li>
    <li>{ext("https://posthog.com/privacy", "PostHog")}</li>
    <li>{ext("https://policies.google.com/privacy", "Google")}</li>
  </ul>
);

const PL: LegalSection[] = [
  {
    heading: "W skrócie",
    body: <p>Italica to projekt edukacyjny. <strong>Niczego nie sprzedaję.</strong> Nie ma kont, logowania, zamówień ani płatności. Strona korzysta z AI firm Anthropic i OpenAI, a za Twoją zgodą zbiera dane o tym, jak jest używana.</p>,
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
    body: <p>Tekst wpisany w wyszukiwarce w nagłówku, a w doradcy fraza, którą Claude układa na podstawie rozmowy, trafia przez funkcję w Supabase do OpenAI (serwery w USA). Model text-embedding-3-small zamienia go na liczby, a Supabase porównuje je i słowa kluczowe z opisami produktów. Sama wyszukiwarka w nagłówku nie korzysta z Anthropic. Nie wpisuj w niej danych osobowych.</p>,
  },
  {
    heading: "Analityka: Amplitude",
    body: (
      <>
        <p>Analityka włącza się dopiero po kliknięciu „Akceptuję” w okienku o cookies. Zmienisz decyzję w każdej chwili przyciskiem „Ustawienia cookies” w stopce. Korzystam z dwóch narzędzi, Amplitude i PostHog, żeby projekt nie był przywiązany do jednego.</p>
        <p>Po zgodzie Amplitude (serwery w USA) dostaje informacje o tym, jak używasz strony:</p>
        <ul>
          <li>odwiedzane podstrony i to, skąd przychodzisz,</li>
          <li>kliknięcia w menu, wybrany nastrój, korzystanie z formularzy,</li>
          <li>frazy wpisane w wyszukiwarce w nagłówku, w całości,</li>
          <li>oglądane produkty, koszyk i udawane zamówienia (bez danych z formularza),</li>
          <li>w czacie z doradcą tylko numer i długość wiadomości, bez treści,</li>
          <li>urządzenie, przeglądarkę i przybliżoną lokalizację na podstawie adresu IP.</li>
        </ul>
      </>
    ),
  },
  {
    heading: "Analityka: PostHog",
    body: (
      <>
        <p>Po tej samej zgodzie PostHog (serwery w Unii Europejskiej) dostaje:</p>
        <ul>
          <li>odwiedzane podstrony i to, skąd przychodzisz,</li>
          <li>korzystanie z doradcy: wybrany nastrój, pokazane produkty oraz numer i długość wiadomości,</li>
          <li>dane techniczne o odpowiedziach AI w czacie: model, liczbę tokenów, czas, ewentualny błąd, język, numer wiadomości i to, czy doradca czegoś szukał, bez treści rozmowy,</li>
          <li>oglądane produkty, dodania do koszyka i udawane zamówienia (bez danych z formularza),</li>
          <li>urządzenie, przeglądarkę i przybliżoną lokalizację. Adresu IP PostHog nie zapisuje.</li>
        </ul>
        <p>Mniej więcej co dziesiąta sesja jest nagrywana jako odtworzenie tego, co działo się na ekranie. Teksty i pola formularzy są w nagraniach zamaskowane, a nagrania są przechowywane przez 30 dni.</p>
        <p>PostHog służy też do eksperymentów: gdy jakiś prowadzę, może przydzielić Ci jeden z wariantów strony.</p>
      </>
    ),
  },
  {
    heading: "Hosting i czcionki",
    body: <p>Stronę hostuje Vercel, który widzi adres IP i zapisuje logi żądań. Czat używa adresu IP, żeby ograniczać liczbę wiadomości na godzinę. Czcionki są pobierane z serwerów Google.</p>,
  },
  {
    heading: "Co zostaje w Twojej przeglądarce",
    body: <p>Koszyk, wybrany język, decyzja o analityce, rozmowa z doradcą, identyfikatory Amplitude i PostHog (także w ciasteczkach, tylko po zgodzie) i pliki strony zapisane po to, żeby ładowała się szybciej. Możesz to usunąć w ustawieniach przeglądarki.</p>,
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
    body: <p>Italica is an educational project. <strong>I do not sell anything.</strong> There are no accounts, sign-in, orders or payments. The site uses AI from Anthropic and OpenAI and, with your consent, collects data about how it is used.</p>,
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
    body: <p>The text typed into the header search, and in the advisor the phrase that Claude writes from the conversation, is sent through a Supabase function to OpenAI (servers in the USA). The text-embedding-3-small model turns it into numbers, and Supabase compares them, along with keywords, with product descriptions. The header search itself does not use Anthropic. Do not type personal information into it.</p>,
  },
  {
    heading: "Analytics: Amplitude",
    body: (
      <>
        <p>Analytics starts only after you click "Accept" in the cookie pop-up. You can change your mind at any time with "Cookie settings" in the footer. I use two tools, Amplitude and PostHog, so that the project is not tied to one.</p>
        <p>Once you agree, Amplitude (servers in the USA) receives information about how you use the site:</p>
        <ul>
          <li>the pages you visit and where you came from,</li>
          <li>menu clicks, the mood you pick, use of forms,</li>
          <li>the phrases typed into the header search, in full,</li>
          <li>products viewed, the shopping bag and pretend orders (without the form data),</li>
          <li>for the advisor chat only the number and length of messages, not their content,</li>
          <li>your device, browser and approximate location based on your IP address.</li>
        </ul>
      </>
    ),
  },
  {
    heading: "Analytics: PostHog",
    body: (
      <>
        <p>With the same consent, PostHog (servers in the European Union) receives:</p>
        <ul>
          <li>the pages you visit and where you came from,</li>
          <li>your use of the advisor: the mood you pick, the products shown, and the number and length of your messages,</li>
          <li>technical data about the AI replies in the chat: model, token counts, time taken, any error, language, message number and whether the advisor searched for something, without the content of the conversation,</li>
          <li>products viewed, additions to the bag and pretend orders (without the form data),</li>
          <li>your device, browser and approximate location. PostHog does not store your IP address.</li>
        </ul>
        <p>About one session in ten is recorded as a replay of what happened on screen. Text and form fields are masked in the recordings, and the recordings are kept for 30 days.</p>
        <p>PostHog is also used for experiments: when I run one, it may assign you one of the variants of the site.</p>
      </>
    ),
  },
  {
    heading: "Hosting and fonts",
    body: <p>The site is hosted by Vercel, which sees your IP address and keeps request logs. The chat uses the IP address to limit the number of messages per hour. Fonts are loaded from Google's servers.</p>,
  },
  {
    heading: "What stays in your browser",
    body: <p>The shopping bag, your language, your analytics choice, the advisor conversation, Amplitude and PostHog identifiers (also in cookies, only if you agree) and site files saved so that it loads faster. You can delete them in your browser settings.</p>,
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
