<script lang="ts">
  // A YouTube video that loads nothing from YouTube until the reader clicks.
  // Before the click it shows our own poster image, so the page makes no
  // request to Google (no cookies, no trackers). After the click it swaps in
  // the youtube-nocookie player and starts playing.
  // Without an id it renders a labeled placeholder, for drafts whose video
  // isn't published yet.
  type YouTubeEmbedProps = {
    id?: string;
    title: string;
    poster?: string;
    caption?: string;
  };

  const { id = '', title, poster = '', caption = '' } = $props<YouTubeEmbedProps>();

  let playing = $state(false);
</script>

<figure class="my-8">
  <div class="relative aspect-video w-full overflow-hidden rounded border border-slate-200 bg-slate-900">
    {#if !id}
      <div class="flex h-full w-full items-center justify-center p-6 text-center text-sm text-slate-300">
        [video placeholder: {title}]
      </div>
    {:else if playing}
      <iframe
        class="absolute inset-0 h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        {title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
      ></iframe>
    {:else}
      <button
        type="button"
        class="group absolute inset-0 h-full w-full cursor-pointer"
        aria-label={`Play video: ${title}`}
        onclick={() => (playing = true)}
      >
        {#if poster}
          <img src={poster} alt="" class="h-full w-full object-cover" loading="lazy" decoding="async" />
        {/if}
        <span
          class="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 transition group-hover:bg-black/85"
        >
          <svg viewBox="0 0 24 24" class="ml-1 h-8 w-8 fill-white" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        </span>
      </button>
    {/if}
  </div>
  {#if caption}
    <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">{caption}</figcaption>
  {/if}
</figure>
