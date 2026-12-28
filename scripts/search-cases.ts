// Zestaw testowy wyszukiwarki: zapytania PL i EN z regułami, które produkty są trafne.
// Katalog ma ok. 1000 pozycji, więc zamiast listy ID jest warunek na polach produktu.
// Katalog nie ma danych o kolorze, dlatego zapytań o kolor tu nie ma.

export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  family: string | null;
  mood: string[];
  details: { label: string; value: string }[] | null;
}

type Rule = (p: CatalogProduct) => boolean;

const detailsText = (p: CatalogProduct) => (p.details ?? []).map(d => d.value).join(' ');

const name = (re: RegExp): Rule => p => re.test(p.name.toLowerCase());
const text = (re: RegExp): Rule => p => re.test(`${p.name} ${p.description}`.toLowerCase());
const full = (re: RegExp): Rule => p => re.test(`${p.name} ${p.description} ${detailsText(p)}`.toLowerCase());
const category = (...c: string[]): Rule => p => c.includes(p.category);
const mood = (m: string): Rule => p => p.mood.includes(m);
const all = (...rules: Rule[]): Rule => p => rules.every(r => r(p));
const any = (...rules: Rule[]): Rule => p => rules.some(r => r(p));

// Rodzaj produktu po nazwie (nazwy są mieszane, polskie i angielskie).
const bra = any(name(/biustonosz|stanik|\bbra\b|bralet/), all(category('biustonosze'), p => !name(/majtki|szlafrok|piżam/)(p)));
const panties = any(category('majtki'), name(/majtki|stringi|thong|brief|panty|cheeky|brazil|brazyl|figi|hipster|hiphugger|shortie|v-string/));
const pyjamas = name(/piżam|pajama|pyjama|\bpj\b|sleep set/);
const nightgown = name(/koszul\S* nocn|koszulk|halk|\bslip\b|chemise|babydoll|nightgown|nightie/);
const robe = name(/szlafrok|\brobe\b|kimono/);
const sleepwear = any(pyjamas, nightgown, robe, category('piżamy'));
const set = any(name(/komplet|zestaw|\bset\b/), category('zestawy'));

const lace = text(/koronk|\blace\b/);
const satin = text(/satyn|satin/);
const silk = text(/jedwab(?!ist)|\bsilk/);
const modal = full(/\bmodal/);
const cotton = any(text(/bawełn|cotton/), full(/100% ?(czysta )?bawełn/));
const seamless = text(/bezszw|seamless|bez (widocznych )?szw|no[- ]show/);

export interface SearchCase {
  key: string;
  lang: 'pl' | 'en';
  query: string;
  relevant: Rule;
}

const pl = (key: string, query: string, relevant: Rule): SearchCase => ({ key, lang: 'pl', query, relevant });
const en = (key: string, query: string, relevant: Rule): SearchCase => ({ key, lang: 'en', query, relevant });

export const CASES: SearchCase[] = [
  pl('koronkowy-biustonosz', 'koronkowy biustonosz', all(bra, lace)),
  pl('push-up', 'biustonosz push-up', all(bra, text(/push[- ]?up/))),
  pl('bez-fiszbin', 'stanik bez fiszbin', all(bra, full(/bez fiszbin|bezfiszbin|bez drut|wire-?free|wireless/))),
  pl('sportowy', 'stanik sportowy', all(bra, text(/sportow|sport/))),
  pl('bezszwowe', 'majtki bezszwowe', all(panties, seamless)),
  pl('stringi', 'stringi', name(/string|thong/)),
  pl('brazyliany', 'koronkowe brazyliany', all(panties, lace, text(/brazyl|brazil|cheeky/))),
  pl('bawelniane-majtki', 'bawełniane majtki na co dzień', all(panties, cotton)),
  pl('wysoki-stan', 'majtki z wysokim stanem', all(panties, full(/wysok\S* (stan|tali)|high[- ]?(waist|rise|leg)/))),
  pl('jedwabna-koszula', 'jedwabna koszula nocna', all(nightgown, silk)),
  pl('satynowa-pizama', 'satynowa piżama', all(pyjamas, satin)),
  pl('modal', 'piżama z modalu', all(sleepwear, modal)),
  pl('szlafrok', 'szlafrok', robe),
  pl('body', 'koronkowe body', all(name(/\bbody\b|bodysuit|teddy/), lace)),
  pl('gorset', 'gorset', name(/gorset|korset|corset|bustier/)),
  pl('podwiazki', 'bielizna z podwiązkami', full(/podwiąz|garter/)),
  pl('do-spania', 'coś miękkiego do spania', all(sleepwear, mood('sleepy'))),
  pl('wygodny-stanik', 'wygodny stanik na co dzień', all(bra, mood('daily'))),
  pl('bez-ogonkow', 'pizama satynowa', all(pyjamas, satin)),
  // Takie długie frazy buduje Doradca prezentów.
  pl('doradca-komplet', 'zmysłowy koronkowy komplet na rocznicę', all(set, lace, mood('sexy'))),
  pl('doradca-pizama', 'miękka wygodna piżama dla mamy na prezent', all(pyjamas, mood('sleepy'))),
  pl('doradca-szlafrok', 'elegancki satynowy szlafrok na prezent dla żony', all(robe, satin)),

  en('en-lace-bra', 'lace bra', all(bra, lace)),
  en('en-push-up', 'push-up bra', all(bra, text(/push[- ]?up/))),
  en('en-sports-bra', 'sports bra', all(bra, text(/sportow|sport/))),
  en('en-seamless', 'seamless panties', all(panties, seamless)),
  en('en-thong', 'thong', name(/string|thong/)),
  en('en-cotton', 'comfortable cotton underwear for everyday', all(panties, cotton)),
  en('en-silk-nightgown', 'silk nightgown', all(nightgown, silk)),
  en('en-satin-robe', 'satin robe', all(robe, satin)),
  en('en-pyjamas', 'soft pyjamas', all(pyjamas, mood('sleepy'))),
  en('en-anniversary', 'sexy lace set for an anniversary', all(set, lace, mood('sexy'))),
];

// Zestaw kontrolny: inne sformułowania, spisane przed budowaniem słownika i nieużywane do strojenia.
export const HOLDOUT: SearchCase[] = [
  pl('k-figi', 'figi koronkowe', all(panties, lace)),
  pl('k-fiszbiny', 'biustonosz z fiszbinami', all(bra, full(/(?<!bez )fiszbin|underwire|drucian/))),
  pl('k-halka', 'halka satynowa', all(nightgown, satin)),
  pl('k-kimono', 'kimono', robe),
  pl('k-stringi', 'bezszwowe stringi', all(name(/string|thong/), seamless)),
  pl('k-podwiazki', 'komplet z podwiązkami', all(full(/podwiąz|garter/), set)),
  pl('k-nocna', 'koszula nocna dla mamy', nightgown),
  pl('k-ramiaczka', 'biustonosz bez ramiączek', all(bra, full(/bez ramiącz|bezramiącz|strapless|odpinan\S* ramiącz/))),
  pl('k-modelujace', 'wyszczuplające majtki', all(panties, full(/wyszczupl|modeluj|rzeźbi|shap|sculpt/))),
  en('k-en-strapless', 'strapless bra', all(bra, full(/bez ramiącz|bezramiącz|strapless|odpinan\S* ramiącz/))),
  en('k-en-shaping', 'shaping briefs', all(panties, full(/wyszczupl|modeluj|rzeźbi|shap|sculpt/))),
  en('k-en-cotton-thong', 'cotton thong', all(name(/string|thong/), cotton)),
  en('k-en-silk-pyjamas', 'silk pyjamas', all(pyjamas, silk)),
  en('k-en-bodysuit', 'bodysuit with lace', all(name(/\bbody\b|bodysuit|teddy/), lace)),
  en('k-en-wireless', 'wireless bra', all(bra, full(/bez fiszbin|bezfiszbin|bez drut|wire-?free|wireless/))),
  en('k-en-nightie', 'nightie', nightgown),
];

// Zapytania opisowe: bez nazw cech, więc słownik w bazie nic tu nie pomaga. Reguły są przybliżone.
const bras = (p: CatalogProduct) => p.category === 'biustonosze' || /biustonosz|stanik|\bbra\b/.test(p.name.toLowerCase());
const sportsBra = all(bras, text(/sportow|sport/));
const warm = full(/ciep|flanel|polar|plusz|welur|długi rękaw|długim rękawem/);
const invisible = full(/niewidoczn|no[- ]show|bezszw|pod ubraniem|gładk|seamless/);

export const DESCRIPTIVE: SearchCase[] = [
  pl('o-sukienka', 'coś, czego nie widać pod obcisłą sukienką', invisible),
  pl('o-upal', 'przewiewna rzecz na upalne noce', full(/oddychaj|przewiewn|lekk/)),
  pl('o-noc-poslubna', 'coś na noc poślubną', all(mood('sexy'), full(/koronk|jedwab|babydoll|podwiąz|teddy/))),
  pl('o-literowka', 'koronkwy biustonsz', all(bras, full(/koronk|lace/))),
  pl('o-zima', 'ciepłe ubranko na zimowe wieczory', warm),
  pl('o-kanapa', 'coś, w czym wygodnie poleżę na kanapie', any(category('piżamy'), pyjamas, robe, name(/koszul\S* nocn|koszulk/))),
  pl('o-kapiel', 'okrycie po kąpieli', robe),
  pl('o-biegaczka', 'coś dla biegaczki na trening', sportsBra),
  pl('o-talia', 'coś, co optycznie wysmukli talię', full(/wyszczupl|modeluj|rzeźbi|sculpt|shap/)),
  pl('o-skora', 'naturalne tkaniny dla wrażliwej skóry', full(/bawełn|jedwab(?!ist)|modal|cotton/)),
  en('o-en-dress', 'something invisible under a tight dress', invisible),
  en('o-en-winter', 'warm clothes for winter evenings', warm),
  en('o-en-shower', 'something to wear after a shower', robe),
  en('o-en-gym', 'gym top with good support', sportsBra),
];
