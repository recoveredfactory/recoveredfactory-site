<script lang="ts">
  import { onMount } from 'svelte';
  import { copy } from '$lib/copy';
  import { MAX_COMMENT } from '$lib/pulse/answers';

  const { data } = $props();
  const t = $derived(copy[data.lang].ui.pulse);

  let comment = $state('');
  let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const save = async (words = '') => {
    const response = await fetch('/api/pulse', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...data.tap, comment: words }),
    });
    if (!response.ok) throw new Error(`pulse ${response.status}`);
  };

  // The answer is saved here, not on the server's GET: a scanner that opens the
  // link without running the page leaves no vote.
  onMount(() => {
    if (data.tap) save().catch(() => (status = 'error'));
  });

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (!comment.trim() || status === 'sending') return;
    status = 'sending';
    try {
      await save(comment);
      status = 'sent';
    } catch {
      status = 'error';
    }
  };
</script>

<svelte:head>
  <title>{t.title}</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="mx-auto max-w-2xl px-5 py-12 sm:px-8">
  {#if data.tap}
    <h1 class="db-hed">{t.title}</h1>
    <p class="db-graf mt-3">{t.heard[data.tap.answer]}</p>
    <noscript><p class="mt-3 text-fire-deep">{t.noscript}</p></noscript>

    {#if status === 'sent'}
      <p class="db-hed mt-8" role="status">{t.sent}</p>
    {:else}
      <form class="mt-8 flex flex-col gap-3" onsubmit={submit}>
        <label class="font-semibold" for="pulse-comment">{t.ask[data.tap.answer]}</label>
        <textarea
          bind:value={comment}
          class="db-input"
          id="pulse-comment"
          maxlength={MAX_COMMENT}
          rows="4"
        ></textarea>
        <p class="db-smoke">{t.optional}</p>
        <button class="db-button self-start" disabled={status === 'sending'} type="submit">{t.send}</button>
      </form>
    {/if}
    {#if status === 'error'}
      <p class="mt-3 text-fire-deep" role="alert">{t.error}</p>
    {/if}
    <p class="db-smoke mt-8">{t.privacy}</p>
  {:else}
    <p class="db-graf">{t.invalid}</p>
  {/if}
</main>
