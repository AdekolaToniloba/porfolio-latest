/** Neither script exists on the page until its id is configured and the visitor has agreed. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? '';

/** Whoever would receive data. The question, the privacy page and the saved answer all name them. */
export const providers = [GA_ID && 'Google Analytics', CLARITY_ID && 'Microsoft Clarity'].filter(Boolean);
export const measures = providers.length > 0;
export const providerNames = providers.join(' and ');
