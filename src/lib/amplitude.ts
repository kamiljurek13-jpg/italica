import * as amplitude from '@amplitude/analytics-browser';
import { removeBrowserData } from './browserData';
import { capturePostHog } from './posthog';

// Stays false until the visitor agrees, so nothing is sent or queued before that.
let started = false;

export const initAmplitude = () => {
  if (started) return;
  started = true;
  const apiKey = import.meta.env.VITE_AMPLITUDE_API_KEY || 'YOUR_AMPLITUDE_API_KEY';
  amplitude.init(apiKey, undefined, {
    // Overrides an opt-out remembered from an earlier refusal.
    optOut: false,
    defaultTracking: {
      sessions: true,
      pageViews: true,
      formInteractions: true,
      fileDownloads: true,
    },
  });
};

export const stopAmplitude = () => {
  if (started) amplitude.setOptOut(true);
  removeBrowserData(['AMP']);
  return started;
};

const trackEvent = (eventName: string, eventProperties?: Record<string, unknown>) => {
  if (!started) return;
  amplitude.track(eventName, eventProperties);
};

// Also sent to PostHog: the advisor's AI observability and experiments are measured against these.
const trackInBoth = (eventName: string, eventProperties: Record<string, unknown>) => {
  trackEvent(eventName, eventProperties);
  capturePostHog(eventName, eventProperties);
};

export const trackGiftHelperMoodClick = (mood: string) => {
  trackInBoth('Gift Helper Mood Selected', {
    mood,
    timestamp: new Date().toISOString(),
  });
};

export const trackGiftHelperRecommendation = (mood: string, products: { id: string }[]) => {
  trackInBoth('Gift Helper Recommendation Generated', {
    mood,
    productCount: products.length,
    productIds: products.map(p => p.id),
    timestamp: new Date().toISOString(),
  });
};

// Free text can contain personal details, so only its shape is tracked.
export const trackGiftHelperChatMessage = (turn: number, length: number) => {
  trackInBoth('Gift Helper Chat Message Sent', {
    turn,
    length,
    timestamp: new Date().toISOString(),
  });
};

export const trackNavigationMenuOpened = (action: 'open' | 'close') => {
  trackEvent('Navigation Menu Opened', { action });
};

export const trackNavigationCategoryClicked = (category: string, source: 'desktop_dropdown' | 'mobile_menu') => {
  trackEvent('Navigation Category Clicked', { category, source });
};

export const trackSearchOpened = () => {
  trackEvent('Search Opened');
};

export const trackSearchQueryEntered = (query: string, resultsCount: number) => {
  trackEvent('Search Query Entered', { query, results_count: resultsCount });
};

export const trackSearchPopularClicked = (searchTerm: string) => {
  trackEvent('Search Popular Clicked', { search_term: searchTerm });
};

export const trackProductViewed = (product: { id: string; name: string; category: string; price: number }) => {
  trackInBoth('Product Viewed', product);
};

export const trackProductAddedToCart = (product: { id: string; name: string; category: string; price: number; quantity: number }) => {
  trackInBoth('Product Added to Cart', product);
};

export const trackOrderCompleted = (order: {
  total: number;
  subtotal: number;
  shipping: number;
  itemCount: number;
  items: { id: string; name: string; price: number; quantity: number }[];
}) => {
  trackInBoth('Order Completed', {
    ...order,
    revenue: order.total,
  });
};
