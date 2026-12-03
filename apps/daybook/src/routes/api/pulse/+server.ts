import { json } from '@sveltejs/kit';
import { getSubscriberEmail, tagSubscriberByName } from '$lib/kit';
import { MAX_COMMENT, isAnswer, isPulseDate, isSubscriberId } from '$lib/pulse/answers';
import { saveResponse } from '$lib/pulse/store.server';

/**
 * Saves one reader's answer. Only the page's script calls this: opening the
 * email link records nothing, because mail scanners open every link.
 */
export const POST = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const { date, answer, subscriberId } = body ?? {};
  const comment = typeof body?.comment === 'string' ? body.comment.trim().slice(0, MAX_COMMENT) : '';

  if (!isPulseDate(date) || !isAnswer(answer) || !isSubscriberId(subscriberId)) {
    return json({ ok: false }, { status: 400 });
  }

  try {
    const email = await getSubscriberEmail(subscriberId);
    // Not a subscriber. Answer as if it worked, so ids cannot be probed.
    if (!email) return json({ ok: true });

    await saveResponse({ date, subscriberId, answer, comment, at: new Date().toISOString() });

    // The saved answer is the record; a Kit tag that fails does not undo it.
    await tagSubscriberByName({ email, tag: `pulse:${answer}` }).catch((err: Error) =>
      console.error('[pulse] Kit tag failed', { answer, error: err?.message }),
    );
    return json({ ok: true });
  } catch (err) {
    console.error('[pulse] Save failed', { date, error: (err as Error)?.message });
    return json({ ok: false }, { status: 502 });
  }
};
