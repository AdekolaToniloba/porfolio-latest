import { consent } from './consent';

/** The only events this site sends, and only after a visitor has agreed. */
export type EventName =
  | 'cv_download'
  | 'case_study_open'
  | 'project_visit'
  | 'github_visit'
  | 'email_copy'
  | 'article_read'
  | 'hunt_started'
  | 'hunt_completed';

type Gtag = (command: 'event', name: EventName, detail?: Record<string, string>) => void;

/** `gtag` only exists once consent has been given and the script has loaded. */
export function track(name: EventName, detail?: Record<string, string>) {
  if (typeof window === 'undefined' || consent.get() !== 'granted') return;
  (window as Window & { gtag?: Gtag }).gtag?.('event', name, detail);
}
