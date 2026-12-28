import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Gift, Moon, Flame, Coffee, Send } from 'lucide-react';
import { getProductRecommendations, searchProducts } from '@/lib/anthropic';
import { askGiftAdvisor, ChatError, type ChatEntry } from '@/lib/giftChat';
import type { SearchResult } from '@/hooks/useSemanticSearch';
import { trackGiftHelperChatMessage, trackGiftHelperMoodClick, trackGiftHelperRecommendation } from '@/lib/amplitude';
import { useLanguage } from "@/context/LanguageContext";

type Mood = 'sleepy' | 'sexy' | 'daily';

const moodConfig = {
  sleepy: {
    icon: Moon,
    label: { pl: 'Sleep', en: 'Sleep' },
    description: { pl: 'Miękkie, wygodne rzeczy do spania', en: 'Soft, comfortable things to sleep in' },
    color: 'bg-blue-500 hover:bg-blue-600',
  },
  sexy: {
    icon: Flame,
    label: { pl: 'Sexy', en: 'Sexy' },
    description: { pl: 'Odważne, przyciągające wzrok', en: 'Bold and eye-catching' },
    color: 'bg-red-500 hover:bg-red-600',
  },
  daily: {
    icon: Coffee,
    label: { pl: 'Na co dzień', en: 'Everyday' },
    description: { pl: 'Wygodne, zapominasz że masz na sobie', en: 'So comfortable you forget you have it on' },
    color: 'bg-amber-500 hover:bg-amber-600',
  },
};

const ProductCards = ({ products }: { products: SearchResult[] }) => {
  const { t } = useLanguage();

  return (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {products.map((product) => (
      <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-6">
          <h4 className="text-xl font-serif mb-2">{product.name}</h4>
          <p className="text-sm text-muted-foreground mb-4">
            {product.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">
              {product.price} zł
            </span>
            <Link to={`/product/${product.id}`}>
              <Button variant="outline" size="sm">
                {t("Zobacz szczegóły", "View details")}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
  );
};

const STORAGE_KEY = 'italica_gift_chat';

const loadEntries = (): ChatEntry[] => {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
};

// What the customer asked for last and still has no answer to.
type Request = { mood: Mood } | { text: string };

const GiftHelper = () => {
  const { t, lang } = useLanguage();
  // Kept for the tab's lifetime so that t("Zobacz szczegóły", "View details") and back does not lose the conversation.
  const [entries, setEntries] = useState<ChatEntry[]>(loadEntries);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<'limit' | 'failed' | null>(null);
  const [failed, setFailed] = useState<Request | null>(null);

  const lastQuestionRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (interacted.current) {
      lastQuestionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [entries, loading]);

  const answer = async (request: Request, history: ChatEntry[]): Promise<ChatEntry> => {
    if ('mood' in request) {
      const products = await getProductRecommendations(request.mood);
      trackGiftHelperRecommendation(request.mood, products);
      return {
        role: 'assistant',
        content: t(
          `Oto propozycje na nastrój ${moodConfig[request.mood].label.pl}. Jeśli chcesz coś doprecyzować — okazję, fason albo budżet — napisz w polu na górze.`,
          `Here are some ideas for the ${moodConfig[request.mood].label.en} mood. To narrow them down by occasion, cut or budget, type in the box at the top.`,
        ),
        products,
      };
    }

    const { reply, searchQuery, maxPrice } = await askGiftAdvisor(history, lang);
    if (!searchQuery) return { role: 'assistant', content: reply };

    const products = await searchProducts(searchQuery, maxPrice);
    trackGiftHelperRecommendation('chat', products);
    return {
      role: 'assistant',
      content: products.length
        ? reply
        : `${reply}\n\n${t('Na razie nic nie pasuje — spróbuj opisać to inaczej lub zmienić budżet.', 'Nothing matches yet. Try describing it differently or changing the budget.')}`,
      products,
    };
  };

  const run = async (request: Request, history: ChatEntry[]) => {
    interacted.current = true;
    setEntries(history);
    setLoading(true);
    setError(null);
    setFailed(null);

    try {
      const entry = await answer(request, history);
      setEntries([...history, entry]);
    } catch (err) {
      console.error('Gift Helper error:', err);
      setError(err instanceof ChatError && err.status === 429 ? 'limit' : 'failed');
      setFailed(request);
    } finally {
      setLoading(false);
    }
  };

  const lastQuestion = entries.map(e => e.role).lastIndexOf('user');

  const handleMoodClick = (mood: Mood) => {
    if (loading) return;
    setSelectedMood(mood);
    trackGiftHelperMoodClick(mood);
    run({ mood }, [...entries, { role: 'user', content: `${t('Nastrój', 'Mood')}: ${t(moodConfig[mood].label.pl, moodConfig[mood].label.en)}` }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setSelectedMood(null);
    trackGiftHelperChatMessage(entries.filter(m => m.role === 'user').length + 1, text.length);
    run({ text }, [...entries, { role: 'user', content: text }]);
  };

  const handleReset = () => {
    setEntries([]);
    setSelectedMood(null);
    setError(null);
    setFailed(null);
  };

  return (
    <section className="py-16 px-4 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Gift className="w-8 h-8 text-primary" />
            <h2 className="text-4xl font-serif font-light">{t("Doradca Prezentów", "Gift Advisor")}</h2>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("Opisz własnymi słowami, czego szukasz, albo wybierz nastrój", "Describe what you're looking for in your own words, or pick a mood")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 max-w-2xl mx-auto mb-8">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            maxLength={500}
            aria-label={t("Napisz do doradcy", "Message the advisor")}
            placeholder={t("np. coś na rocznicę, z koronką, do 300 zł", "e.g. something for an anniversary, with lace, under 300 zł")}
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            <Send className="w-4 h-4 mr-2" />
            {t("Wyślij", "Send")}
          </Button>
        </form>

        {/* Mood Selection Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {(Object.keys(moodConfig) as Mood[]).map((mood) => {
            const config = moodConfig[mood];
            const Icon = config.icon;
            const isSelected = selectedMood === mood;

            return (
              <Card
                key={mood}
                className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
                  isSelected ? 'ring-2 ring-primary shadow-lg' : ''
                }`}
                onClick={() => handleMoodClick(mood)}
              >
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className={`p-4 rounded-full ${config.color} text-white`}>
                      <Icon className="w-8 h-8" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-serif">{config.label[lang]}</CardTitle>
                  <CardDescription className="text-base">
                    {config.description[lang]}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Conversation */}
        <div className="space-y-6 mb-6" aria-live="polite">
          {entries.map((entry, i) =>
            entry.role === 'user' ? (
              <div key={i} ref={i === lastQuestion ? lastQuestionRef : undefined} className="flex justify-end scroll-mt-24">
                <p className="max-w-[80%] rounded-2xl bg-primary px-4 py-3 text-primary-foreground whitespace-pre-wrap break-words">
                  {entry.content}
                </p>
              </div>
            ) : (
              <div key={i} className="space-y-4">
                <p className="w-fit max-w-[80%] rounded-2xl bg-muted px-4 py-3 whitespace-pre-wrap break-words">
                  {entry.content}
                </p>
                {entry.products?.length ? <ProductCards products={entry.products} /> : null}
              </div>
            ),
          )}
        </div>

        <div>
          {loading && (
            <div className="flex items-center gap-3 mb-6 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <p>{t("Szukamy idealnych produktów dla Ciebie...", "Finding the perfect pieces for you...")}</p>
            </div>
          )}

          {error && (
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <p className="text-red-500">
                {error === 'limit'
                  ? t('Za dużo wiadomości naraz. Spróbuj za godzinę albo wybierz nastrój.', 'Too many messages at once. Try again in an hour or pick a mood.')
                  : t('Nie udało się pobrać odpowiedzi. Spróbuj ponownie.', "Couldn't get a reply. Please try again.")}
              </p>
              {failed && (
                <Button onClick={() => run(failed, entries)} variant="outline" size="sm">
                  {t("Spróbuj ponownie", "Try again")}
                </Button>
              )}
            </div>
          )}

          {entries.length > 0 && !loading && (
            <div className="text-center mt-3">
              <Button onClick={handleReset} variant="link" size="sm" className="text-muted-foreground">
                {t("Zacznij od nowa", "Start over")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default GiftHelper;
