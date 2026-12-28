// Both tools run under the same consent.
import { initAmplitude, stopAmplitude } from './amplitude';
import { initPostHog, stopPostHog } from './posthog';

export const startAnalytics = () => {
  initAmplitude();
  initPostHog();
};

export const stopAnalytics = () => {
  const wasRunning = [stopAmplitude(), stopPostHog()].some(Boolean);
  // The only reliable way to also end a running session recording.
  if (wasRunning) window.location.reload();
};
