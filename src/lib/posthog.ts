import posthog from 'posthog-js';
import { removeBrowserData } from './browserData';

// Stays false until the visitor agrees. Even an opted-out PostHog fetches feature flags, so it is not loaded before that.
let started = false;

export const initPostHog = () => {
  if (started) return;
  const key = import.meta.env.VITE_PUBLIC_POSTHOG_KEY;
  if (!key) {
    if (import.meta.env.DEV) {
      console.error('VITE_PUBLIC_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_KEY is configured');
    }
    return;
  }
  started = true;
  posthog.init(key, {
    api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com',
    defaults: '2026-08-30',
    person_profiles: 'identified_only',
    // Only the events named in the code. Autocapture would pick up the text of whatever gets clicked.
    autocapture: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_performance: false,
    capture_exceptions: false,
    enable_recording_console_log: false,
    disable_surveys: true,
    disable_product_tours: true,
    disable_conversations: true,
    // Recordings show the layout only: no page text and nothing typed.
    session_recording: { maskAllInputs: true, maskTextSelector: '*' },
  });
};

export const capturePostHog = (event: string, properties?: Record<string, unknown>) => {
  if (started) posthog.capture(event, properties);
};

// Sent with chat messages, so the server records the AI call only for visitors who agreed.
export const postHogHeaders = (): Record<string, string> =>
  started
    ? { 'X-PostHog-Distinct-Id': posthog.get_distinct_id(), 'X-PostHog-Session-Id': posthog.get_session_id() }
    : {};

export const stopPostHog = () => {
  if (started) {
    posthog.opt_out_capturing();
    // Keeps the SDK from writing its data back while the page unloads.
    posthog.set_config({ disable_persistence: true });
  }
  removeBrowserData(['ph_', '__ph']);
  return started;
};
