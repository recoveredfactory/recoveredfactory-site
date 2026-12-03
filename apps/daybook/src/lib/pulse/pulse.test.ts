import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isPulseDate, isSubscriberId } from './answers';

// No bucket in tests; mocked because the real SDK takes seconds to load.
vi.mock('@aws-sdk/client-s3', () => ({ S3Client: class {} }));
vi.mock('$app/environment', () => ({ dev: true }));
vi.mock('$env/dynamic/private', () => ({ env: {} }));
const kit = vi.hoisted(() => ({ getSubscriberEmail: vi.fn(), tagSubscriberByName: vi.fn() }));
vi.mock('$lib/kit', () => kit);

const today = new Date().toISOString().slice(0, 10);

const setup = async () => {
  vi.resetModules();
  const { POST } = await import('../../routes/api/pulse/+server');
  const { summarize } = await import('./store.server');
  const tap = (body: unknown) =>
    POST({
      request: new Request('https://d.test/api/pulse', { method: 'POST', body: JSON.stringify(body) }),
    } as never);
  return { tap, summarize };
};

beforeEach(() => {
  kit.getSubscriberEmail.mockReset().mockResolvedValue('reader@example.org');
  kit.tagSubscriberByName.mockReset().mockResolvedValue(undefined);
});

describe('pulse', () => {
  it('counts a reader once, keeps the last answer and the comment', async () => {
    const { tap, summarize } = await setup();
    await tap({ date: today, answer: 'missing', subscriberId: '7', comment: 'Newark' });
    await tap({ date: today, answer: 'useful', subscriberId: '7' });
    await tap({ date: today, answer: 'useful', subscriberId: '8' });
    expect(await summarize(today)).toEqual({
      date: today,
      total: 2,
      counts: { useful: 2, toomuch: 0, missing: 0 },
      comments: 1,
    });
  });

  it('saves nothing for an unknown subscriber, and does not say so', async () => {
    kit.getSubscriberEmail.mockResolvedValue(null);
    const { tap, summarize } = await setup();
    expect((await tap({ date: today, answer: 'useful', subscriberId: '9' })).status).toBe(200);
    expect((await summarize(today)).total).toBe(0);
  });

  it('keeps the answer when the Kit tag fails', async () => {
    kit.tagSubscriberByName.mockRejectedValue(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { tap, summarize } = await setup();
    expect((await tap({ date: today, answer: 'useful', subscriberId: '7' })).status).toBe(200);
    expect((await summarize(today)).total).toBe(1);
  });

  it('refuses an unfilled merge tag, a bad answer and an old date', async () => {
    const { tap } = await setup();
    expect((await tap({ date: today, answer: 'useful', subscriberId: '{{ subscriber.id }}' })).status).toBe(400);
    expect((await tap({ date: today, answer: 'great', subscriberId: '7' })).status).toBe(400);
    expect((await tap({ date: '2020-01-01', answer: 'useful', subscriberId: '7' })).status).toBe(400);
    expect(isPulseDate('2026-02-31', Date.parse('2026-03-01'))).toBe(false);
    expect(isSubscriberId('0')).toBe(false);
  });
});
