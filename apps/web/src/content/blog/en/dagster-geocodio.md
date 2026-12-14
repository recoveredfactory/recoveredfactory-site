---
id: "dagster-geocodio"
title: "Dagster + Geocodio: The Five Pillars of a Production Geocoding Pipeline"
date: "2026-12-14"
description: "Five structural decisions for geocoding addresses at scale, with a runnable reference implementation and a Claude Code skill that applies them to your own Dagster project."
type: "post"
byline: "David Eads"
tags:
  - "field-notes"
lang: "en"
previewImage: "/images/dagster-geocodio-preview.jpg"
# rel=canonical points to Geocodio's copy:
canonicalUrl: "https://www.geocod.io/code-and-coordinates/2026-12-14-dagster-geocodio-the-five-pillars-of-a-production-geocoding-pipeline"
wideMedia: true
---

<script>
  import YouTubeEmbed from '$lib/components/YouTubeEmbed.svelte';
</script>

<aside>
  <p><em>This post also appears on <a href="https://www.geocod.io/code-and-coordinates/2026-12-14-dagster-geocodio-the-five-pillars-of-a-production-geocoding-pipeline">the Geocodio blog</a>.</em></p>
</aside>

Geocoding, the process of turning written addresses into geographic coordinates, is critical to all kinds of analysis. I've used it many times as a data journalist to understand geographic patterns in crime data, parking tickets, and more and learned along the way that a geocoder will happily return *something* for almost any input, including inputs that are subtly or grossly wrong. A well-built pipeline is critical for successfully integrating volume geocoding into your data systems and analysis. When we get to testing, you’ll really see why.

It's also (relatively) costly, in both money and time. Done poorly, it adds drag and cost. That's where [Geocodio](https://geocod.io) and [Dagster](https://dagster.io) come in. Geocodio is a geocoding platform with a straightforward approach to the problem; Dagster is a data orchestration tool I’ve found is especially good at integrating third-party services. Together, they let you build a process that's trustworthy and cost-efficient.

I find it helpful to think about geocoding pipelines in terms of five pillars. These are key structural decisions you'll need to make in order to effectively and efficiently geocode addresses at scale.

1. **Partitioning:** How is your data structured and does the schema drift over time or by source?
1. **Deterministic normalization:** How can you clean up the addresses for efficient geocoding and caching?
1. **Caching and normalizing results:** How are you going to store successful existing results?
1. **Testing data, logic, and integrations:** How will you determine how accurate your data is and that your system works as expected?
1. **Downstream joins and aggregations:** How will you make your geographic data useful?

This post covers implementing a geocoding pipeline in Dagster, a widely-used orchestration tool, using Geocodio, my favorite geocoding platform.

*There's a runnable reference implementation under [reference/](https://github.com/Geocodio/dagster-geocodio-skill/tree/63d58d206df7037cb4d2bdd07162259392b149f9/reference) and a Claude Code skill that will implement these principles into your own Dagster+Geocodio project.*

These pillars aren't Dagster- or Geocodio-specific — they describe any geocoding pipeline at scale. But Dagster makes them easy to implement: partitioning, asset checks, IOManagers, and sensors map nicely to the pillars below.

Geocodio exists in a big ecosystem of geocoding tools, from free options like [Nominatim](https://nominatim.org/) and the [US Census Geocoder](https://geocoding.geo.census.gov/geocoder/) to a range of [commercial options](https://www.geocod.io/compare-geocoding-services) with differing tradeoffs in terms of cost, accuracy, speed, and storage restrictions. I first used Geocodio on a 54-million-row [ProPublica investigation](https://www.geocod.io/updates/2019-03-05-propublica-using-geocodio-to-build-a-news-app) into Chicago parking tickets. I'll cover what I learned about doing that without burning through budget or trust in the output.

We're using Geocodio because their license terms unambiguously permit the sorts of analytical reuse this post is about, and because their responses come with Census identifiers and selected statistics attached inline. You don't have to make additional round-trips to [Census Data APIs](https://www.census.gov/data/developers/data-sets.html) for the boilerplate variables or use expensive techniques to determine appropriate Census identifiers.

There’s a [reference implementation](https://ripa.recoveredfactory.net) that geocodes and visualizes real world address data about law enforcement stops by the [San Diego Police Department](https://data.sandiego.gov/datasets/police-ripa-stops/), warts and all.

<YouTubeEmbed id="A1Z_W0LlaDU" title="Dagster + Geocodio: the blueprint" poster="/images/dagster-geocodio/video-blueprint-poster.jpg" />

This post uses Python, but the process is the same in other languages. We are using features available in the open source version of Dagster.

## Dagster's asset-driven philosophy
Dagster organizes pipelines around *assets*  — named, persistent things like a table, a parquet file, or a model artifact — rather than around tasks or scripts. Assets are represented by Python functions and related to each other in a directed graph that wires together the dependencies between assets.

Running a function to produce an asset’s current value is called materialization. You materialize an asset when you want a fresh version of it; if its upstream dependencies haven't changed, you don't have to.

Dagster tracks which assets exist, when each was last materialized, and what each depended on. And it offers first class support for real-world orchestration needs like retries, monitoring, coordinating interaction with 3rd party APIs, incremental processing, and abstracting away storage details. This distinguishes it from systems that prioritize transformation like dbt and Coalesce, and makes Dagster specifically useful for integrating with platforms like Geocodio.

For geocoding work, the model fits well. Your raw inputs are an asset. Your normalized addresses are an asset. Your geocoder cache is an asset. Your geocoded rows are an asset. Your joined-with-Census output is an asset. They’re all synced up using Dagster’s graph, with affordances to observe what happens at each step, test outputs, run incrementally, recover from failure, and emit notifications.

<figure class="my-8">
  <picture>
    <source media="(max-width: 639px)" srcset="/images/dagster-geocodio/dagster-lineage-detail.jpg" />
    <img
    src="/images/dagster-geocodio/dagster-lineage.jpg"
    alt="The Dagster UI’s Global Asset Lineage view for the reference pipeline: ripa_stops feeds ripa_stops_clean, then geocoded_stops (4 of 5 asset checks passed), which feeds stops per district per year and stops per tract per year, then cartography."
    class="w-full rounded border border-slate-200"
    loading="lazy"
    decoding="async"
  />
  </picture>
</figure>

Each is independently materializable, observable, and re-runnable. You can blow away the joined output and rebuild it from the cache without paying for additional geocoding lookups. Swap a normalization rule, and only the downstream half of the graph has to re-materialize. Dagster's IOManagers handle persistence, so any asset is introspectable at the storage layer with whatever tools you'd use against a DuckDB file or a parquet directly.

The other piece worth naming up front is *asset checks*. These are first-class validations that ride along with an asset and run at materialization time. You'll see them used heavily under the Testing pillar. For now, the mental model is: every node in the asset graph can have checks attached, those checks gate the pipeline, and their results show up in the same observability surfaces as the materializations themselves.

*A note about our reference implementation: Dagster’s project layout conventions, configuration approach, and abstractions for organizing your pipelines changed recently. Our skill can generate both the [newer, component-based system](https://docs.dagster.io/guides/build/components) and the older `definitions`-driven system.*

From what I can tell, there’s still a lot of code in the wild using the older approach, so we provide reference implementations in both styles. The code samples in this post are the same in both architectures but with different configuration and discovery mechanisms. If using the skill to create a new project, consider choosing the newer component approach.

*A note on code samples: The examples use pandas for legibility because it’s easy to reason about the core logic when data handling is simply `DataFrame` in → `DataFrame` out. But passing whole DataFrames between assets carries real costs at scale. Instead, the reference and skill hand file paths between assets and do the heavy work in DuckDB over parquet.*

## Partitioning
Partitions generally refer to different physical slices of the same data, e.g. one file per year. In Dagster, asset partitions are slices of the same asset. Crucially, each partition can have its own processing logic.

Whether and how to partition depends almost entirely on your source data. Most of the principles in this post are things you should do some version of. Partitioning is the open-ended one — you might not need it.

As a general rule, I think partitions are most useful when input schemas differ. If you have data from multiple sources with different structures, partitions per source can help you combine them all in a consistent structure. Similarly, if data comes from yearly reports and the shape changes over time, partitions per year provide an elegant fit.

Doing this in Dagster is relatively straightforward. The reference uses the San Diego Police Department's [RIPA stops dataset](https://data.sandiego.gov/datasets/police-ripa-stops/), which catalogs all stops by law enforcement (primarily vehicular and pedestrian). Year appears to be a meaningful-enough boundary — analytical questions are often framed per-year and any single year isn’t a gigantic dataset:

```python
from dagster import StaticPartitionsDefinition, asset
from pathlib import Path
import pandas as pd

# Inputs are pre-split into one parquet per year by a fetch script
# (see the reference repo). When the partition axis is the data's
# natural shard, let the partition key drive the path.
RIPA_INPUTS = Path("data/ripa_stops")

YEAR_PARTITIONS = StaticPartitionsDefinition(
    ["2023", "2024", "2025", "2026"]
)

@asset(partitions_def=YEAR_PARTITIONS)
def ripa_stops(context) -> pd.DataFrame:
    year = context.partition_key
    df = pd.read_parquet(RIPA_INPUTS / f"{year}.parquet")
    df["address"] = df.apply(_compose_ripa_address, axis=1)
    return df
```

Materializing one partition (or all of them, or a backfill range) is a one-click operation in the Dagster UI; the partitions show up as a list so it's easy to see which years have been processed.

One thing partitioning surfaced for us in the reference data: over a thousand rows in the source data carry a malformed `STOPDATE` year — `"0023"` instead of a real four-digit year value. Our explicit partitioning strategy makes it easy to filter out rows with malformed dates early.

## Data normalization and cleaning
At this stage you may want to throw out anything you don’t want to process, while prepping the rest. In our reference data, we found stops with an invalid year. Instead of guessing what “0023” might refer to, we generate a pipeline asset that strips those out. Why not just ignore the bad year? We are, effectively, while keeping it around for future reference.

Then we clean up the data to make geocoding faster, less costly, and more accurate. Data normalization is an important step for any kind of geocoding at scale. If you can clean up your inputs, you can save a lot of wasted effort. On the other hand, it’s easy to overdo it, which can cause more problems than it solves. A few hand-rolled rules go a long way, so this stage should implement clear, well-understood transformations, while letting Geocodio handle harder cases like misspellings.

Take these addresses:

```text
3401 W Diversey Ave Chicago IL
3401 West Diversey Avenue, Chicago IL
3401 W. DIVERSEY AVE., CHICAGO, IL
3401 Wset Diversey, Chicago IL
```

They all refer to the same place, but all are written slightly differently.

If we collapse at least some of these into the same string, we can geocode once for the lot. And, anticipating the next section, that normalized string plus any additional query parameters becomes the basis of the cache key.

The regex below collapses the first three into one string. The typo in the fourth is a different kind of problem. Leave it to Geocodio, which is built for exactly that. 

These simply become code paths in your Dagster asset pipeline, e.g. via an intermediate `normalized_addresses` asset.

The reference's regex approach is small enough to fit in a single function. A map of suffix substitutions, a few patterns for the noise that creeps in from CSV → string conversions and human entry, and that's the whole normalizer:

```python
import re

STREET_TYPE_MAP = {
    "STREET": "ST", "AVENUE": "AVE", "BOULEVARD": "BLVD",
    "DRIVE": "DR", "ROAD": "RD", "LANE": "LN", "COURT": "CT",
    "PLACE": "PL", "HIGHWAY": "HWY", "PARKWAY": "PKWY",
    "TERRACE": "TER", "CIRCLE": "CIR", "TRAIL": "TRL",
    "EXPRESSWAY": "EXPY",
}
DIRECTION_MAP = {"NORTH": "N", "SOUTH": "S", "EAST": "E", "WEST": "W"}

_STREET_TYPE_RE = re.compile(r"\b(" + "|".join(STREET_TYPE_MAP) + r")\b")
_DIRECTION_RE = re.compile(r"\b(" + "|".join(DIRECTION_MAP) + r")\b")
_DECIMAL_ZERO_RE = re.compile(r"\b(\d+)\.0\b")    # "4400.0" -> "4400"
_PUNCT_RE = re.compile(r"[.,;#]")                  # "W." -> "W", "Ave," -> "Ave"
_WS_RE = re.compile(r"\s+")

def _normalize_string(value: str) -> str:
    s = value.upper()
    s = _DECIMAL_ZERO_RE.sub(r"\1", s)
    s = s.replace("&", " AND ")                    # intersections
    s = _PUNCT_RE.sub(" ", s)
    s = _DIRECTION_RE.sub(lambda m: DIRECTION_MAP[m.group(1)], s)
    s = _STREET_TYPE_RE.sub(lambda m: STREET_TYPE_MAP[m.group(1)], s)
    return _WS_RE.sub(" ", s).strip()
```

Adding a rule is one line in the map. Exhaustively testing the function is straightforward — pure input/output, no API, no fixtures.

A crucial question at the normalization stage is what spatial resolution you need. For example, take these addresses from Chicago: 3401 W. Diversey Ave, 3406 W. Diversey Ave, 3452 W. Diversey Ave.

We could feed all these addresses as-is into Geocodio and get back detailed coordinates for each one. Or we could collapse them all to 3400 W. Diversey Ave, which Geocodio places on that block — fine for analysis at the block level, and a massive cache win. This is how I turned 54 million rows of very messy address data into a stable set of about 40,000 block-level addresses for the ProPublica investigation.

In our reference, normalization and deduplication make a real dent. The city's current file holds about 273,000 stops going back to late 2023. Matching exact strings brings that down to about 77,000 unique addresses. Normalizing gets it to about 40,000, roughly a 7× reduction. That's about 40,000 geocoding lookups instead of 273,000, sent in about 40 batch requests of 1,000 addresses each.

Each append you request adds one more lookup per address, so [Census](https://www.geocod.io/docs/#census-block-tract-fips-codes-amp-msa-csa-codes) and [ACS](https://www.geocod.io/docs/#census-acs-american-community-survey) appends increase the total. If you request an ACS append, though, the Census geographies come with it at no extra cost. Even with appends, deduplicating first keeps the bill smaller and more predictable than geocoding every row. 

Adding more years of data and more San Diego addresses will mean additional efficiency gains.

## Set up caching and wire up Geocodio
Caching addresses is the next crucial step. Crunching millions of rows down to tens of thousands is a big win, but you still don't want to repeat an expensive operation whose results change infrequently more than you have to.

Normalized names give us a base for creating cache keys. Because Geocodio, like most geocoders, allows for additional parameters to be passed along with an address, it's usually a good idea to cache the whole query in some fashion, then hash it to form a key.

In the reference implementation, that takes the form of a small frozen dataclass plus a hash function:

```python
from dataclasses import dataclass, asdict; import json; import hashlib  

@dataclass(frozen=True, slots=True)
class NormalizedQuery:
    endpoint: str                                   # "forward" / "intersection" / "components" / "reverse"
    address: str | None
    components: tuple[tuple[str, str], ...] | None  # sorted (k, v) pairs
    coordinates: tuple[float, float] | None         # reverse lookups, rounded
    append_fields: tuple[str, ...]                  # sorted, lowercased

def query_hash(q: NormalizedQuery) -> str:
    canonical = json.dumps(asdict(q), sort_keys=True, default=list)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()
```

A classic pattern: Reformatted-but-equivalent inputs hash to the same key. A new append field produces a new key and fetches fresh; old entries stay valid. The API version is deliberately not in the key. Geocodio's client pins it, and v2.1 returns the same JSON as v2, so a version tag would have thrown away a full cache for nothing.

Storage is cheap, and JSON in databases is well-supported, so store the **full query response** alongside the query and the hash. Adding a derived column later becomes a SQL change, not a re-fetch.

In this simple example, the cache logic sits inline with the geocoding asset during processing. Every row checks the cache first, fetches only on a miss, and writes back add-only. The whole pattern fits on one screen:

```python
@asset(
    ins={"upstream": AssetIn(key=AssetKey("ripa_stops"))},
    partitions_def=YEAR_PARTITIONS,
)
def geocoded_stops(
    context,
    upstream: pd.DataFrame,
    geocodio: GeocodioResource,
    cache: ResourceParam[GeocodingCache],
) -> pd.DataFrame:
    queries = [
        normalize_query(a, endpoint="forward",
                        append_fields=geocodio.default_fields)
        for a in upstream["address"].astype(str)
    ]
    keys = [query_hash(q) for q in queries]

    # One lookup per distinct key, however many rows share it.
    by_key = dict(zip(keys, queries))
    responses = cache.get_many(list(by_key))
    misses = [k for k in by_key if k not in responses]
    if misses:
        fresh = geocodio.geocode_concurrent([by_key[k] for k in misses])
        cache.put_many([(k, by_key[k], r) for k, r in zip(misses, fresh)])
        responses.update(zip(misses, fresh))
    context.log.info(f"cache hits={len(by_key) - len(misses)} misses={len(misses)}")

    # Fan the responses back out to every row.
    return _append_geocoded_columns(upstream, [responses[k] for k in keys])
```

A re-run against a warm cache is free. A re-run against new rows fetches only the new rows. Add `school` (school districts) alongside `census` and the rows using the new field get new hashes; everything else in the cache stays valid.

The misses go to Geocodio as batch queries, not one request per address. The reference's GeocodioResource chunks them on the caller's side to stay under [Geocodio’s batch limits](https://www.geocod.io/docs/#batch-geocoding).

Because Geocodio has [a generous rate limit](https://www.geocod.io/common-questions-about-geocoding-and-geocodio) (1,000 single-address requests per minute on Pay-as-you-go and Flex, no limit on Unlimited), and batch requests don’t count against it, you can request those batches in parallel. Our reference implementation uses both batching and concurrent requests to tackle a real world workload of several hundred thousand rows.

An important note when batching is that your inputs should have repeated addresses if normalization did its job, but that also means Geocodio will geocode the same address as many times as it appears. For this reason, you should deduplicate before batch processing and then fan the results back out to the corresponding rows.

Of course, you'll also need to decide when to invalidate the cache. There are several models worth knowing about:

- **Query-hash add-only** (the reference's default). Reformatted-but-equivalent inputs hit the same entry; a new append field or endpoint produces a new hash and fetches fresh. Old entries stay.
- **Time-based.** Re-fetch entries older than N months for data that drifts geographically — new construction, street renames, neighborhood boundary changes.
- **Manual flush.** A CLI or Dagster op that clears entries by predicate, for known-bad cache states or vendor incidents.
- **Accuracy-driven retry.** Re-fetch rows that scored below threshold, in case Geocodio's algorithm has improved since the original fetch.

Dagster provides powerful tools via asset checks and sensors (and their hosted product, Dagster+, has even more affordances) for monitoring data quality and triggering these.

For example, let’s say you add ~1,000 new addresses to a database every day. You could build a Dagster sensor that fires a warning if more than 2% of the addresses in the full set don’t match or have an accuracy score below 0.8.

The reference's cache keeps what each of these needs: a timestamp on every entry for time-based refresh, a delete-by-key for targeted flushes, and a way to sweep stored responses for accuracy-driven retries. The skill will help you pick a strategy.

## Normalize your stored locations
In March 2026, Geocodio [added Stable Address Keys](https://www.geocod.io/updates/2026-03-13-introducing-stable-address-keys), which further helps address de-duplication by creating a universal identifier for every known variation of an address.

These don’t replace a cache key — you don’t know the address key until you’ve sent Geocodio an address — but you should take advantage of them once you have them. But even with address pre-processing and a cache key, there’s a decent chance you’ll still have multiple strings that map to the same actual location.

Stable address keys also make refreshes simple. Store the key with each record, and when a new legislative session starts, send those keys back to Geocodio with the congressional district append. Because you're requesting an append, you only pay for the district data. Geocodio doesn't charge you to geocode the same addresses again.

A small helper makes the "free coordinate, paid append" billing concrete. Hand Geocodio a `stable_address_key` as the query string and the addresses are not re-resolved — only the appends count against quota:

```python
def refresh_appends_for_stable_keys(
    stable_keys: Sequence[str],
    fields: Sequence[str],
    geocodio: GeocodioResource,
    cache: GeocodingCache,
    *,
    force: bool = False,
) -> dict[str, dict]:
    append_fields = tuple(sorted(fields))
    # A stable key goes to Geocodio as-is. Don't run it through the
    # address normalizer: an upper-cased key doesn't match.
    queries = {
        sk: NormalizedQuery(endpoint="forward", address=sk, components=None,
                            coordinates=None, append_fields=append_fields)
        for sk in dict.fromkeys(stable_keys)
    }
    hashes = {sk: query_hash(q) for sk, q in queries.items()}

    cached = {} if force else cache.get_many(list(hashes.values()))
    misses = [sk for sk in queries if hashes[sk] not in cached]
    if misses:
        fresh = geocodio.geocode_concurrent(
            [queries[sk] for sk in misses], fields=list(append_fields)
        )
        if force:
            for sk in misses:
                cache.delete(hashes[sk])    # add-only cache: delete, then put
        cache.put_many(
            [(hashes[sk], queries[sk], r) for sk, r in zip(misses, fresh)]
        )
        cached.update({hashes[sk]: r for sk, r in zip(misses, fresh)})
    return {sk: cached[hashes[sk]] for sk in queries}
```

The cache key incorporates the field set, so refreshing ("cd",) doesn't collide with a later refresh of ("school",) — each combination gets its own slot. The force flag is for the moments you *know* the cached payload is stale (Congress redistricted, school boundaries shifted) and a date-based cache flush is too broad a hammer.

In the reference, a small `congressional_districts_by_stable_key` asset wraps the helper and exposes the force flag via a Pythonic Config class which makes it configurable on a per-run basis in Dagster:

```python
class CongressionalDistrictsRefreshConfig(Config):
    force_refresh: bool = False

@asset(deps=["addresses_by_stable_key"], group_name="ripa")
def congressional_districts_by_stable_key(
    context,
    config: CongressionalDistrictsRefreshConfig,
    addresses_by_stable_key: pd.DataFrame,
    geocodio: GeocodioResource,
    cache: ResourceParam[GeocodingCache],
) -> pd.DataFrame:
    ...
```

*One caveat: Geocodio doesn't issue stable address keys for results that only resolve to a city, county or state. In this data, that's the 18% of stops with no street address, and the reference's `addresses_by_stable_key` leaves them out. Keys can also be reissued at a finer precision as coverage improves, so a key for a block can later become a key for a house number. If you join on them, plan for that.*

## Testing logic, integration, and most importantly, the output itself
It's always important to test code, but I've found it especially important to test geocoding pipelines in multiple ways for all the reasons related to cost and need for resilience we outlined above.

I'm someone who likes an iterative approach to engineering. Geocoding pipelines do *not* benefit from that — they're much more of a "measure twice, cut once" kind of a thing in the resource-constrained environments where I've used them.

Start with unit tests on the pure functions: Normalization golden cases, cache-key stability, response parsing. The reference includes a representative set. Then add integration tests against recorded Geocodio responses: VCR fixtures capture the wire format once (with the API key scrubbed) and replay offline forever. The reference's tests run against those cassettes, so CI never needs a key.

But the most important testing for a geocoding pipeline isn't unit or integration testing, it's validation of the *actual data* coming out of the pipeline. This is where Dagster asset checks shine. They run at materialization time, against the real geocoder output, and they're often your best automated line of defense between all manner of row-level data quirks and whatever consumes it downstream. (Human review on a sampled tail is the other; checks make some failure modes visible, they don't eliminate all potential issues.)

The canonical five:

- **Accuracy floor** — fail (or warn) if more than N% of geocodes scored below a configurable threshold.
- **Unmatched rate** — fail if more than N% of rows came back without a match at all.
- **Append-field schema** — fail if any of the requested append fields (tract, district, etc.) came back malformed or missing.
- **Place fallback rate** — fail if more than N% of rows resolved to a city centroid because the upstream address had no block or street. These rows pile up on top of each other on any map, and their tract assignment is meaningless.
- **Expected behavior** — e.g. all addresses in Chicago should also be in Illinois; check known values against responses for particularly thorny or tricky cases as well as common ones.

The first three follow the same shape; here's the accuracy floor as a worked example. The reference ships all five alongside the geocoded asset, each wired up with a single factory call:

```python
@asset_check(asset=geocoded_stops, name="accuracy_floor")
def accuracy_floor(context, df: pd.DataFrame) -> AssetCheckResult:
    below = df["geocoded_accuracy"].fillna(0) < 0.8
    pct = float(100.0 * below.mean()) if len(df) else 0.0
    return AssetCheckResult(
        passed=bool(pct <= 5.0),
        metadata={
            "observed_below_pct": round(pct, 2),
            "rows_below": int(below.sum()),
            "rows_total": int(len(df)),
        },
    )
```

A failing check shows up in the Dagster UI next to the asset, with the metadata visible inline. You can fail the pipeline on a bad check, warn but continue, or use sensors to alert downstream — your call per check.

To help test expected behaviors, I love making big spreadsheets of checks where I determine what the answer should be independent of Geocodio or whatever tool I'm using, then use the asset check framework to compare to the service or pipeline's answer. The expected-behavior check in the reference takes two opt-in inputs: a CSV of known answers and a list of named invariants (pandas-style expressions) the materialized data must satisfy.

```python
@asset_check(asset=geocoded_stops, name="expected_behavior")
def expected_behavior(context, df: pd.DataFrame) -> AssetCheckResult:
    failures = []

    # Known-answer CSV: address -> expected geocoded_* fields.
    for _, expected in pd.read_csv("data/known_answers.csv").iterrows():
        got = df[df["address"] == expected["address"]]
        if got.empty:
            failures.append({"address": expected["address"], "reason": "missing"})
            continue
        for col in expected.index.drop("address"):
            if not _values_match(got.iloc[0][col], expected[col]):
                failures.append({"address": expected["address"], "column": col})

    # Named invariants -- e.g. "every San Diego row geocodes to California".
    invariants = [
        ("san_diego_in_ca",
         "CITYNAME != 'SAN DIEGO' | geocoded_formatted.str.contains('CA').fillna(True)"),
    ]
    invariant_failures = [n for n, expr in invariants if not df.eval(expr).all()]

    return AssetCheckResult(
        passed=not (failures or invariant_failures),
        metadata={
            "known_answer_failures": failures,
            "invariant_failures": invariant_failures,
        },
    )
```

The pattern is open-ended on purpose. A spreadsheet of "this address should land in this tract" becomes a regression test the moment you save it as `known_answers.csv`. A domain rule ("Cook County rows must come back with state IL") becomes an invariant expression. Both run on every materialization, fail clearly, and surface diagnostics in the same UI as the materialization itself.

Even the best asset checks have a blind spot: a clean accuracy score on an address that was wrong or ambiguous on input. That's where human review comes in, and it's the part that resists automation.

On the project where I geocoded 54 million rows of Chicago parking-ticket data, I learned that a wrong address can easily get a confident answer and a good accuracy score. Take "3200 East 35th Street" in Chicago — the kind of row that turned up by the thousands. There is no 3200 East 35th; the street runs east only a few blocks before hitting Lake Michigan. Geocodio's best guess is 3200 *West* 35th Street, which exists. But the original could just as easily have been 320 East 35th Street — also a real address, just a different entry mistake — with a stray digit added on entry. Either is plausible, and both come back with respectable accuracy scores. The data alone can't tell us which was intended.

In a great example of how earthy real world data can be, these tickets had been entered on little Blackberry-style keypads, and watching the ticket agents work convinced me characters were getting transposed all over the place. Without reconstructing each writer's route by badge, date, and timestamp — fields with their own integrity issues — we couldn't really know which guess was right.

<figure class="rf-narrow my-8">
  <img
    src="/images/dagster-geocodio/digiticket.jpg"
    alt="A Saltus Technologies digiTICKET kit: a Motorola handheld with a small physical keypad running the ticketing app, beside a Zebra portable printer."
    class="w-full rounded border border-slate-200"
    loading="lazy"
    decoding="async"
  />
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">Chicago’s parking tickets were entered on handhelds like these. Image: Saltus Technologies, via <a href="https://www.appwaresolutions.com/eu/handheld-ecitation-solution-for-police-departments-by-digiticket.html">Appware Solutions</a>.</figcaption>
</figure>

For that project, we threw out about 12% of the rows as mangled beyond our ability to geocode or scoring below an accuracy floor we'd set. Of the 88% that remained, we hand-sampled, manually reviewed, and estimated about 94% accuracy.

My bosses, accustomed to the certainty of the small, relatively clean datasets often used in investigative journalism, didn't love that. But that's the nature of geocoding real-world data at scale, especially anything from before the era of widespread address autocomplete.

Even more recent real world address data can be funky. We found in our reference project that 18% of stops recorded by the San Diego Police Department from late 2023 through 2026 had no street address at all, just the city. At least it all collapses down to one input query!

## Join with other data
Finally, the point of all this: using the data to do something or see something.

Geocodio's Census appends are doing a lot of work here. Two things in particular:

First, they save you a second round-trip to the Census Data API for the boilerplate variables most analyses end up wanting alongside coordinates. Geocodio’s [ACS appends](https://www.geocod.io/docs/#census-acs-american-community-survey) cover median household income (economics), owner and renter occupancy (housing), and race and ethnicity breakdowns (demographics).

The Census API is free and powerful, but kind of a drag. Getting something as simple as median household income by county in Florida involves another API key and knowing things like the appropriate Census product and its identifier, knowing median income is tracked by variable `B19013_001E`, and that Florida’s Census identifier is 12. And then you have to parse the results.

Geocodio’s ACS appends, which avoid all the extra overhead of constructing Census queries and return data in a sensible format, made it easy to add some useful Census stats to my Missouri Vehicle Stops project:

<figure class="my-8">
  <picture>
    <source media="(max-width: 639px)" srcset="/images/dagster-geocodio/vsr-census-panel-detail.jpg" />
    <img
    src="/images/dagster-geocodio/vsr-census-panel.jpg"
    alt="The Census data panel on the Missouri Vehicle Stops page for Cape Girardeau, MO, from Geocodio’s jurisdiction lookup: population 40,047, median age 34.2, median household income $54,870, a race and ethnicity breakdown, and its congressional, state legislative and metro area."
    class="w-full rounded border border-slate-200"
    loading="lazy"
    decoding="async"
  />
  </picture>
</figure>

Second, and even more powerful, the [Census append](https://www.geocod.io/docs/#census-block-tract-fips-codes-amp-msa-csa-codes) hands you FIPS codes (Census **GEOIDs)** at every standard level: block, block group, tract, county, state, plus place and metro area (MSA/CSA) codes. Those GEOIDs are the join keys for TIGER boundary files and most other federal datasets, so you can attach the polygon for any geography Census publishes without owning a spatial index or writing a single line of geopandas.

<figure class="my-8">
  <img
    src="/images/dagster-geocodio/vsr-cape-girardeau.jpg"
    alt="The Missouri Vehicle Stops page for Cape Girardeau Police Dept: 5,546 stops in 2025, ranked 47th of 560 agencies, beside a MapLibre map outlining the city’s boundary."
    class="w-full rounded border border-slate-200"
    loading="lazy"
    decoding="async"
  />
</figure>

Congressional and school districts work a little differently. They come from their own appends ([cd](https://www.geocod.io/docs/#congressional-districts) and [school](https://www.geocod.io/docs/#school-districts)) and don’t come back as GEOIDs. The `cd` append returns a district number and OCD ID, and the `school` append returns a LEA code. To join either one to TIGER boundaries, put the two-digit state FIPS code in front. A congressional district GEOID is the two-digit state code plus the two-digit district number, so Missouri’s first district (state 29, district 01) is 2901. 

Here's a simple example based on our reference. The aggregation side first — pillar 5's killer feature in five lines:

```python
@asset(deps=["geocoded_stops"])
def stops_per_tract(geocoded_stops: pd.DataFrame) -> pd.DataFrame:
    # Geocodio's census append nests by census year -- {"2025": {full_fips: ...}};
    # full_fips is the 15-digit block GEOID, and its first 11 chars are
    # the tract GEOID we want for the polygon join.
    tract_geoid = geocoded_stops["geocoded_census"].map(
        lambda c: c[max(c)]["full_fips"][:11]
        if isinstance(c, dict) and c else None
    )
    return (
        tract_geoid.value_counts()
        .rename_axis("tract_geoid")
        .reset_index(name="stop_count")
    )
```

No spatial join, no polygon library — just a `value_counts` on the tract GEOID Geocodio already returned. That's analysis-ready as-is for a lot of work: tables, bar charts, comparisons across geographies. The reference does the same thing in SQL: it pulls the tract GEOID into its own column as it flattens each response (handling missing or malformed payloads), then counts with a GROUP BY. The one-liner above is the punchline shape.

When you do want to render a map, you load the polygons and join. The reference uses DuckDB's spatial extension to load a Census Cartographic Boundary tracts file (the simplified web-display version, smaller than full TIGER/Line), reproject it to EPSG:4326, and emit geometry as WKB. The GEOID comes from the latest Census year in the response, so you’ll need the boundary file of the same vintage.

```python
@asset
def census_tracts_us() -> pd.DataFrame:
    shp = _ensure_shapefile_unpacked()                # downloaded on demand
    con = duckdb.connect(":memory:")
    con.execute("INSTALL spatial; LOAD spatial;")
    return con.execute(f"""
        SELECT
            GEOID                                              AS tract_geoid,
            ST_AsWKB(ST_Transform(geom,
                                  'EPSG:4269', 'EPSG:4326'))   AS geom_wkb
        FROM ST_Read('{shp}')
    """).df()
```

Then the polygon join filters to a county by GEOID prefix — no spatial intersection, just a string match against the schema:

```python
SAN_DIEGO_COUNTY_GEOID_PREFIX = "06073"   # state 06 (CA) + county 073

@asset(deps=["stops_per_tract", "census_tracts_us"])
def stops_per_tract_with_polygons(
    stops_per_tract: pd.DataFrame,
    census_tracts_us: pd.DataFrame,
) -> pd.DataFrame:
    polygons = census_tracts_us[
        census_tracts_us["tract_geoid"].str.startswith(SAN_DIEGO_COUNTY_GEOID_PREFIX)
    ]
    return stops_per_tract.merge(
        polygons[["tract_geoid", "geom_wkb"]],
        on="tract_geoid", how="left",
    )
```

The county scope is free because it piggybacks on the GEOID schema rather than a polygon intersection. Geometry only enters the picture because we want to render — the analysis itself stays at the GEOID layer.

## Tie it together with Dagster and our Claude Code skill
We've only scratched the surface of how Dagster can integrate geocoding, and I suspect many people coming to this will already have their own IOManagers, partitioning or multi-asset strategies, sensors, scheduled jobs, and the like. They may also be taking advantage of Dagster's hosted version, which provides more features and observability.

That's why I've built a [Claude Code skill](https://github.com/Geocodio/dagster-geocodio-skill) that interviews you about your geocoding needs and integrates into your existing pipeline or sets up a fresh local + deployable/packagable pipeline with reasonable defaults if you just want to turn some spreadsheets into some coordinates and join them with Census boundaries.

<YouTubeEmbed id="8ibbw2eke4Q" title="The Dagster + Geocodio skill in action" poster="/images/dagster-geocodio/video-skill-poster.jpg" />

> In the demo, the data already has coordinates, so the skill switches to reverse geocoding and skips the address cleanup. And because I asked for a map, it also builds vector tiles with tippecanoe.

Your needs and implementation will vary, but the pillars remain to help structure and guide your pipeline development and maintenance.

To restate them one more time as pillars:

1. Ask if you should partition.
1. Normalize your inputs, but just enough.
1. Develop a caching strategy.
1. Test and validate.
1. Join with other datasets and enjoy the sublime utility of geospatial analysis.
