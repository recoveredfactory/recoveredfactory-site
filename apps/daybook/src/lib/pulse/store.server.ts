import {
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { ANSWERS, type Answer } from './answers';

export type PulseResponse = {
  date: string;
  subscriberId: string;
  answer: Answer;
  comment: string;
  at: string;
};

// One object per reader per edition, so a second tap replaces the first and
// nothing is counted twice. The answer is in no key: it can change.
const keyFor = (date: string, id: string) => `responses/${date}/${id}.json`;

const s3 = new S3Client({});
const memory = new Map<string, PulseResponse>(); // dev only, where there is no bucket

const bucket = () => {
  if (!env.PULSE_BUCKET && !dev) throw new Error('PULSE_BUCKET is not set.');
  return env.PULSE_BUCKET;
};

const read = async (key: string): Promise<PulseResponse | null> => {
  const Bucket = bucket();
  if (!Bucket) return memory.get(key) ?? null;
  try {
    const object = await s3.send(new GetObjectCommand({ Bucket, Key: key }));
    return JSON.parse((await object.Body?.transformToString()) ?? 'null');
  } catch (err) {
    if ((err as Error).name === 'NoSuchKey') return null;
    throw err;
  }
};

export const saveResponse = async (next: PulseResponse) => {
  const key = keyFor(next.date, next.subscriberId);
  // Opening the email link again must not wipe what the reader wrote.
  const comment = next.comment || (await read(key))?.comment || '';
  const record = { ...next, comment };
  const Bucket = bucket();
  if (!Bucket) {
    memory.set(key, record);
    return;
  }
  await s3.send(
    new PutObjectCommand({
      Bucket,
      Key: key,
      Body: JSON.stringify(record),
      ContentType: 'application/json',
    }),
  );
};

/** Counts only. No ids and no words leave the bucket this way. */
export const summarize = async (date: string) => {
  const prefix = `responses/${date}/`;
  const Bucket = bucket();
  const keys: string[] = [];
  if (!Bucket) {
    keys.push(...[...memory.keys()].filter((key) => key.startsWith(prefix)));
  } else {
    let token: string | undefined;
    do {
      const page = await s3.send(
        new ListObjectsV2Command({ Bucket, Prefix: prefix, ContinuationToken: token }),
      );
      keys.push(...(page.Contents ?? []).flatMap((item) => (item.Key ? [item.Key] : [])));
      token = page.NextContinuationToken;
    } while (token);
  }
  const responses = (await Promise.all(keys.map(read))).filter((r) => r !== null);
  const counts = Object.fromEntries(
    ANSWERS.map((answer) => [answer, responses.filter((r) => r.answer === answer).length]),
  );
  return {
    date,
    total: responses.length,
    counts,
    comments: responses.filter((r) => r.comment).length,
  };
};
