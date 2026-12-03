import { error, json } from '@sveltejs/kit';
import { isPulseDate } from '$lib/pulse/answers';
import { summarize } from '$lib/pulse/store.server';

// Read by the compose program for the next edition's "You told us" line.
export const GET = async ({ params }) => {
  if (!isPulseDate(params.date)) throw error(404, 'Not found');
  return json(await summarize(params.date), {
    headers: { 'cache-control': 'public, max-age=60' },
  });
};
