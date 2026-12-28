import * as amplitude from '@amplitude/analytics-browser';
import { sessionReplayPlugin } from '@amplitude/plugin-session-replay-browser';

export const initAmplitude = () => {
  const apiKey = import.meta.env.VITE_AMPLITUDE_API_KEY || 'YOUR_AMPLITUDE_API_KEY';
  amplitude.init(apiKey, undefined, {
    defaultTracking: {
      sessions: true,
      pageViews: true,
      formInteractions: true,
      fileDownloads: true,
    },
  });
  amplitude.add(sessionReplayPlugin({ sampleRate: 0.1, maskLevel: 'conservative' }));
};

const trackEvent = (eventName: string, eventProperties?: Record<string, unknown>) => {
  amplitude.track(eventName, eventProperties);
};

export const trackGiftHelperMoodClick = (mood: string) => {
  trackEvent('Gift Helper Mood Selected', {
    mood,
    timestamp: new Date().toISOString(),
  });
};

export const trackGiftHelperRecommendation = (mood: string, products: { id: string }[]) => {
  trackEvent('Gift Helper Recommendation Generated', {
    mood,
    productCount: products.length,
    productIds: products.map(p => p.id),
    timestamp: new Date().toISOString(),
  });
};

// Free text can contain personal details, so only its shape is tracked.
export const trackGiftHelperChatMessage = (turn: number, length: number) => {
  trackEvent('Gift Helper Chat Message Sent', {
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
  trackEvent('Product Viewed', product);
};

export const trackProductAddedToCart = (product: { id: string; name: string; category: string; price: number; quantity: number }) => {
  trackEvent('Product Added to Cart', product);
};

export const trackOrderCompleted = (order: {
  total: number;
  subtotal: number;
  shipping: number;
  itemCount: number;
  items: { id: string; name: string; price: number; quantity: number }[];
}) => {
  trackEvent('Order Completed', {
    ...order,
    revenue: order.total,
  });
};
