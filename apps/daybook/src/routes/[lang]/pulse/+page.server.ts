import { error } from '@sveltejs/kit';
import { isLang } from '$lib/i18n';
import { isAnswer, isPulseDate, isSubscriberId } from '$lib/pulse/answers';

// Where the email's pulse links land: /en/pulse?d=2026-12-03&a=useful&s=123
export const load = ({ params, url, setHeaders }) => {
  const { lang } = params;
  if (!isLang(lang)) throw error(404, 'Not found');
  setHeaders({ 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' });

  const date = url.searchParams.get('d');
  const answer = url.searchParams.get('a');
  const subscriberId = url.searchParams.get('s');
  return {
    lang,
    tap:
      isPulseDate(date) && isAnswer(answer) && isSubscriberId(subscriberId)
        ? { date, answer, subscriberId }
        : null,
  };
};
