import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';
import type { RequestHandler } from './$types';

// recoveredfactory.net/playlist-2026: the link in the Christmas 2026 subscriber email, in front of the
// Spotify playlist of every track we've put under a carousel or video. Temporary (302) so it can
// point somewhere else later.
const PLAYLIST = 'https://open.spotify.com/playlist/6oRtI1g6qD6iZHmDTNi3BB';

// One Umami event per visit, sent from here because a redirect never runs the page script. It
// carries where the link was (email or elsewhere) and nothing about the visitor: no IP, no
// browser, no cookie. So it counts clicks, not people, and mail scanners that follow links count too.
const UMAMI_WEBSITE_ID = 'd70c5b0a-eec2-4628-9481-639be45bd0a6'; // as in app.html
const SEND_TIMEOUT_MS = 1000;

async function count(source: string): Promise<void> {
  // An explicit timer, awaited: Lambda freezes once the response goes out, so an unawaited send is lost.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), SEND_TIMEOUT_MS);
  try {
    const res = await fetch('https://cloud.umami.is/api/send', {
      method: 'POST',
      // Umami's bot filter drops anything not browser-shaped.
      headers: { 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0 (redirect) recoveredfactory.net' },
      body: JSON.stringify({
        type: 'event',
        payload: {
          website: UMAMI_WEBSITE_ID,
          hostname: 'recoveredfactory.net',
          url: '/playlist-2026',
          name: 'playlist_click',
          data: { source },
          language: 'en',
          screen: '0x0',
        },
      }),
      signal: abort.signal,
    });
    if (!res.ok) console.error('[playlist-2026] umami_send_rejected', res.status);
    void res.body?.cancel().catch(() => {});
  } catch (err) {
    console.error('[playlist-2026] umami_send_failed', err instanceof Error ? err.name : typeof err);
  } finally {
    clearTimeout(timer);
  }
}

export const GET: RequestHandler = async ({ url }) => {
  // Only prod counts, so previews and staging stay out of the numbers.
  if (env.PUBLIC_STAGE === 'prod') await count(url.searchParams.get('s') === 'email' ? 'email' : 'other');
  throw redirect(302, PLAYLIST);
};
