---
id: "how-we-make-immigration-daybook"
title: "How we make Immigration Daybook with a custom news database and PromptQL"
date: "2026-12-09"
description: "The Immigration Daybook newsletter is an experiment in producing high-quality, accurate and useful algorithmic content. Here’s how it works."
type: "post"
byline: "David Eads"
editors:
  - "Tory Lysik"
tags:
  - "field-notes"
  - "immigration"
lang: "en"
previewImage: "/images/how-we-make-daybook-workflow.jpg"
---

The Immigration Daybook newsletter is an experiment in producing high-quality, accurate and useful algorithmic content. A lot of AI content is slop. Our goal is to make something nutritious.

It's also an experiment in using artificial intelligence to see the world differently: to make better sense of all the reporting on a topic, whatever its quality, while streamlining production and fact-checking.

Here’s how it works:

Every evening I get a detailed memo with a numbered menu of stories. I can read it on my phone and say, “Let’s run 2, 8, 4, and 5 for our top sections.” The system writes a draft. I edit it, check the sources and lock the English before I review the Spanish. It also orchestrates creating the cleaned, formatted visuals in various formats along with the text.

Then I publish the [Daybook](https://immigrationdaybook.com/) to the web, social and email, in that order. The social slides come from the edition on the website, so I check the page before I broadcast the slides. The English email links to the social posts, so I schedule it last.

We built the database that supplies the menu and the memo bot in [PromptQL](https://promptql.io/). I use their web interface, mobile app, and MCP inside of Claude Code to edit each edition.

PromptQL is a shared AI workspace: a bot that connects to your databases and APIs, builds its own tools to work with them and keeps what it learns. Ours reads the news database, runs the programs that write the memo and the draft, and takes my edits in a conversation.

<figure class="mx-auto my-8" style="max-width: 20rem">
  <img
    src="/images/daybook-promptql/app-desk.png"
    alt="The PromptQL Android app showing the memo bot for the Dec. 9 edition: the opening message from the ingester and PromptQL’s reply that it will run the memo and hold composition until the edition is locked."
    class="w-full rounded border border-slate-200"
    loading="lazy"
    decoding="async"
  />
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">The night’s memo bot opening in the PromptQL Android app.</figcaption>
</figure>

Leveraging the platform’s native features, we also built a wiki. The database holds the reporting; the wiki holds what we’ve learned about the beat and how I want to cover it. Both shape what ends up on my phone. First, the reporting.

<figure class="mx-auto my-8" style="max-width: 30rem">
<svg xmlns="http://www.w3.org/2000/svg" class="rf-fig" viewBox="0 0 500 933" role="img" aria-label="One night of Immigration Daybook, from the evening searches to the web pages, social posts and email, with the six points where the editor decides" font-family="Inter, system-ui, sans-serif"><style>@media (max-width:640px){svg.rf-fig text[font-size="11"]{font-size:12px}svg.rf-fig text[font-size="12"]{font-size:13px}svg.rf-fig text[font-size="12.5"]{font-size:13.5px}svg.rf-fig text[font-size="13"]{font-size:14px}svg.rf-fig text[font-size="14"]{font-size:15px}svg.rf-fig text[font-size="15"]{font-size:16px}}</style><defs>
<marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1e293b"/></marker>
<marker id="r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d81f48"/></marker>
</defs><defs><marker id="k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1e293b"/></marker></defs><text x="8" y="22" font-size="14" font-weight="700" fill="#1e293b">The system</text><text x="283" y="22" font-size="14" font-weight="700" fill="#d81f48">The editor decides</text><rect x="8" y="36" width="260" height="102" rx="8" fill="#ebe7dc"/><text x="20" y="57" font-size="11" font-weight="700" letter-spacing="1.4" fill="#5b6677">INGEST</text><rect x="8" y="152" width="260" height="368" rx="8" fill="#ebe7dc"/><text x="20" y="173" font-size="11" font-weight="700" letter-spacing="1.4" fill="#5b6677">MEMO BOT, IN PROMPTQL</text><rect x="8" y="534" width="260" height="304" rx="8" fill="#ebe7dc"/><text x="20" y="555" font-size="11" font-weight="700" letter-spacing="1.4" fill="#5b6677">PUBLISH</text><rect x="20" y="68" width="236" height="58" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="93" font-size="15" font-weight="700" fill="#1e293b">Ingest</text><text x="33" y="112" font-size="12.5" fill="#5b6677">Searches → 507 candidate items</text><rect x="20" y="184" width="236" height="58" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="209" font-size="15" font-weight="700" fill="#1e293b">Menu</text><text x="33" y="228" font-size="12.5" fill="#5b6677">Numbered options for the editor</text><rect x="20" y="308" width="236" height="76" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="333" font-size="15" font-weight="700" fill="#1e293b">English draft</text><text x="33" y="352" font-size="12.5" fill="#5b6677">Composer drafts the picks,</text><text x="33" y="368" font-size="12.5" fill="#5b6677">then revises on request</text><rect x="20" y="450" width="236" height="58" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="475" font-size="15" font-weight="700" fill="#1e293b">Spanish draft</text><text x="33" y="494" font-size="12.5" fill="#5b6677">Written from the locked English</text><rect x="20" y="566" width="236" height="58" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="591" font-size="15" font-weight="700" fill="#1e293b">Publish</text><text x="33" y="610" font-size="12.5" fill="#5b6677">Record saved to cloud storage</text><rect x="20" y="658" width="112.0" height="76" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="683" font-size="15" font-weight="700" fill="#1e293b">Web</text><text x="33" y="702" font-size="12.5" fill="#5b6677">English and</text><text x="33" y="718" font-size="12.5" fill="#5b6677">Spanish pages</text><rect x="144.0" y="658" width="112.0" height="76" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="157.0" y="683" font-size="15" font-weight="700" fill="#1e293b">Social</text><text x="157.0" y="702" font-size="12.5" fill="#5b6677">Instagram,</text><text x="157.0" y="718" font-size="12.5" fill="#5b6677">Facebook</text><rect x="20" y="768" width="236" height="58" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="793" font-size="15" font-weight="700" fill="#1e293b">Email</text><text x="33" y="812" font-size="12.5" fill="#5b6677">Drafted with links to both</text><path d="M216 126V182" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M76.0 624V656" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M76.0 734V766" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M200.0 624V656" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M200.0 734V766" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M256 224H294V264.0" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><path d="M294 286.0V324H258" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M258 346.0H281" fill="none" stroke="#1e293b" stroke-width="2" marker-start="url(#k)" marker-end="url(#k)"/><path d="M256 368H294V407.0" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><path d="M294 429.0V468H258" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M256 490H294V526.0" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><path d="M294 548.0V584H258" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><path d="M258 696.0H281" fill="none" stroke="#1e293b" stroke-width="2" marker-start="url(#k)" marker-end="url(#k)"/><path d="M256 808H294V849" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/><circle cx="294" cy="275.0" r="11" fill="#d81f48"/><text x="294" y="279.5" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">1</text><text x="314" y="274.0" font-size="14" font-weight="700" fill="#d81f48">Curates the edition</text><text x="314" y="290.0" font-size="12.5" fill="#5b6677">picks stories from the menu</text><circle cx="294" cy="346.0" r="11" fill="#d81f48"/><text x="294" y="350.5" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">2</text><text x="314" y="345.0" font-size="14" font-weight="700" fill="#d81f48">Works the draft</text><text x="314" y="361.0" font-size="12.5" fill="#5b6677">enrich, fact-check, repeat</text><circle cx="294" cy="418.0" r="11" fill="#d81f48"/><text x="294" y="422.5" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">3</text><text x="314" y="417.0" font-size="14" font-weight="700" fill="#d81f48">Locks the English</text><text x="314" y="433.0" font-size="12.5" fill="#5b6677">when the draft is right</text><circle cx="294" cy="537.0" r="11" fill="#d81f48"/><text x="294" y="541.5" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">4</text><text x="314" y="536.0" font-size="14" font-weight="700" fill="#d81f48">Edits the Spanish</text><text x="314" y="552.0" font-size="12.5" fill="#5b6677">then asks to publish both</text><circle cx="294" cy="696.0" r="11" fill="#d81f48"/><text x="294" y="700.5" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">5</text><text x="314" y="695.0" font-size="14" font-weight="700" fill="#d81f48">Checks page and deck</text><text x="314" y="711.0" font-size="12.5" fill="#5b6677">then says “broadcast”</text><circle cx="294" cy="860" r="11" fill="#d81f48"/><text x="294" y="864.5" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">6</text><text x="314" y="859" font-size="14" font-weight="700" fill="#d81f48">Schedules the email</text><text x="314" y="875" font-size="12.5" fill="#5b6677">nothing sends on its own</text><text x="8" y="904" font-size="12" fill="#5b6677">Slides are rendered by a GitHub Action from the saved record:</text><text x="8" y="921" font-size="12" fill="#5b6677">no model call, no deploy.</text></svg>
<figcaption class="rf-image-caption mt-3 text-xs text-slate-500">The human editor touches each edition at least six times between the evening searches and the scheduled email.</figcaption>
</figure>

## Ingesting the news

We want the best reporting on a story whether it was published in English or Spanish. That’s why we build a language-neutral corpus: a piece from Univision Houston can make the English edition for the same reason a piece from CBS Texas can make the Spanish one. We can see the story as a whole across coverage in different languages, in this case the two main languages in the US, Spanish and English.

Every evening the ingester runs a series of searches. I organize them into campaigns: batches of queries aimed at the institutions, policies, places and recurring themes we care about. One might follow 287(g), the program that allows participating state and local agencies to perform certain federal immigration enforcement functions. Others watch detention, visas, litigation, public opinion or the practical administration of the system. The Daybook has a campaign of its own.

The ingester draws on search services, feeds, known outlets and manually maintained lists. It removes obvious duplicates and classifies what it finds. It records the topic, language, geography, publisher and publication time, as well as links found inside each article. Those last links matter. A report about a proposed rule might link to the Federal Register notice. A story about conditions at a detention center might lead to an inspection report. Finding the article is useful; being able to follow its reporting back to a document is better, for us and for the reader.

Grouping stories is imperfect, especially across languages. Two outlets can cover the same narrative in different terms, or use nearly identical language to describe two different stories. I still need to see the underlying articles. On December 2 the ingester recorded **1,773 articles**. Of those, **1,069 went into the editorial handoff, grouped into 507 candidate items**. The memo works from the headlines, leads, outlets and links in that handoff. The full text comes in later, when I’ve picked the stories.

Slop gets dealt with twice at this stage, and neither time by banning an outlet.

First, copies. Before an article is recorded, the ingester compares it with what it already has from the previous two weeks: the same address once the tracking codes are stripped, the same text, nearly the same text, or the same meaning in the same language. When several copies of a story arrive, it keeps the one with a full article from an outlet it can name, not the 240-character stub an aggregator returned. It also drops social media posts and tag and index pages.

Second, relevance. A small model reads each article and labels it core, peripheral or irrelevant to U.S. immigration, and says whether it’s about the United States or somewhere else. Only core and peripheral U.S. stories go into the handoff. That, and leaving out the YouTube videos we collect, is the gap between 1,773 and 1,069.

What the ingester doesn’t do is judge quality. A partisan site, an aggregator or a content farm that writes about immigration is still in the database, because I want to be able to see what’s circulating. The ranking isn’t a quality score either. It favors stories with a lot of related coverage and stories that cite a primary document, and it’s only an order to read in. When we compared rankings with editions I’d picked by hand, none did well: about 60% of a good edition is one-off local reporting.

The ingester keeps the articles, their sources and the day’s groupings in Postgres. We connected that database to PromptQL so the memo bot can start with the day’s candidates and pull up the reporting behind the ones I choose.

## The memo bot

When the night’s reporting is ready, the ingester creates a fresh memo bot in PromptQL for that edition. The memo bot is a conversation, but its first substantial piece of work is a memo produced by a saved program. The program reads the ranked handoff, recent editions and the relevant guidance in the project wiki provided by PromptQL. The memo gives me an executive summary, a handful of candidates for the lead sections and a longer menu for the *Around the system* roundup. Code adds a numbered calendar menu separately. The numbers let me make selections without typing out headlines or moving between a bunch of tabs.

<figure class="mx-auto my-8" style="max-width: 48rem">
  <picture>
    <source media="(max-width: 640px)" srcset="/images/daybook-promptql/memo-m.png" />
    <img
      src="/images/daybook-promptql/memo.png"
      alt="The PromptQL memo bot for the Dec. 2 edition: the conversation on the left and the memo on the right, with its executive summary and numbered candidate stories."
      class="w-full rounded border border-slate-200"
      loading="lazy"
      decoding="async"
    />
  </picture>
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">The memo bot for the Dec. 2 edition. The memo opens beside the conversation, with each candidate story numbered.</figcaption>
</figure>

The memo can use signals such as freshness, volume and the presence of a primary document. None of them decides what leads. A heavily covered story may matter, but it may also be the same reporting repeated everywhere. A procedural decision that makes an appeal deadline shorter could have more practical consequences than a louder story. I want the memo to help me ask: What changed? Is this actually new? What can I say based on the reporting I have? What did I already tell readers yesterday?

The memo bot is where slop gets filtered by judgment. Its instructions say to prefer original reporting, primary documents, established outlets and analysis from people who practice immigration law, even when their posts also market the firm. They say to avoid rewrites and aggregators, keyword-stuffed “complete guide” pages and content-farm posts about studying abroad or finding a job. The memo can use one of those only if it’s the only source for something, and then it has to say so.

Republished copies count as one source, and the link goes to the original we can attribute. A big cluster gets the same suspicion: 33 articles from one wire service are one story. When we checked, 69% of the stories I’d picked by hand weren’t part of any cluster.

A fresh memo bot doesn’t mean starting from scratch. We’ve built a PromptQL wiki of more than 400 pages: part beat notebook, part editing manual. One page explains what a 287(g) agreement lets a sheriff’s office do. Another tells the memo bot to prefer the local reporter who read the agreement over a site that rewrote the reporter’s story. That’s some of what makes the Daybook good. The model doesn’t have to guess what I mean by a good source every night, it has my detailed notes and information to learn from.

The wiki is hand-curated and machine-managed. When an edit points to a rule worth keeping, PromptQL can draft the change and link it to the relevant pages. I review the wording and decide whether it belongs. Cutting a story tonight is one thing; telling every future memo to skip that outlet is another. The memo and draft programs each fetch the current Daybook guidance before they ask a model to write. It took a few weeks of teaching before the memo started giving me the kinds of choices I wanted to make. It also took some deleting. One sprawling wiki page of 40-odd sections became a handful of shorter pages on the memo bot, composition, editorial rules and the calendar. Putting every past decision in the instructions wasn’t making the next decision easier.

<figure class="mx-auto my-8" style="max-width: 30rem">
  <picture>
    <source media="(max-width: 640px)" srcset="/images/daybook-promptql/wiki-update-m.png" />
    <img
      src="/images/daybook-promptql/wiki-update.png"
      alt="Two wiki update cards in the PromptQL conversation, each naming the page it changes and marked “Added to wiki by David Eads.”"
      class="w-full rounded border border-slate-200"
      loading="lazy"
      decoding="async"
    />
  </picture>
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">Two rule changes the memo bot drafted. Neither reached the wiki until I added it.</figcaption>
</figure>

<figure class="mx-auto my-8" style="max-width: 34rem">
<svg xmlns="http://www.w3.org/2000/svg" class="rf-fig" viewBox="0 0 500 502" role="img" aria-label="Edits in the memo bot go three places: a draft edit stays in tonight's edition, a calendar correction is saved to the news database, and a rule reaches the wiki only when the editor adds it" font-family="Inter, system-ui, sans-serif"><style>@media (max-width:640px){svg.rf-fig text[font-size="11"]{font-size:12px}svg.rf-fig text[font-size="12"]{font-size:13px}svg.rf-fig text[font-size="12.5"]{font-size:13.5px}svg.rf-fig text[font-size="13"]{font-size:14px}svg.rf-fig text[font-size="14"]{font-size:15px}svg.rf-fig text[font-size="15"]{font-size:16px}}</style><defs>
<marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1e293b"/></marker>
<marker id="r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d81f48"/></marker>
</defs><defs><marker id="k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1e293b"/></marker><marker id="kr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d81f48"/></marker></defs><rect x="8" y="8" width="484" height="124" rx="8" fill="#ebe7dc"/><text x="20" y="29" font-size="11" font-weight="700" letter-spacing="1.4" fill="#5b6677">KEPT FOR LATER EDITIONS</text><rect x="96" y="232" width="308" height="262" rx="8" fill="#ebe7dc"/><text x="110" y="253" font-size="11" font-weight="700" letter-spacing="1.4" fill="#5b6677">TONIGHT</text><rect x="20" y="40" width="208" height="80" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="33" y="65" font-size="15" font-weight="700" fill="#1e293b">News database</text><text x="33" y="84" font-size="12.5" fill="#5b6677">Articles, sources, groupings,</text><text x="33" y="100" font-size="12.5" fill="#5b6677">calendar watch items</text><rect x="272" y="40" width="208" height="80" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="285" y="65" font-size="15" font-weight="700" fill="#1e293b">Wiki</text><text x="285" y="84" font-size="12.5" fill="#5b6677">400+ pages of beat notes</text><text x="285" y="100" font-size="12.5" fill="#5b6677">and editing rules</text><rect x="110" y="264" width="280" height="60" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="123" y="289" font-size="15" font-weight="700" fill="#1e293b">The memo bot</text><text x="123" y="308" font-size="12.5" fill="#5b6677">Where the editor works on the edition</text><rect x="110" y="420" width="280" height="60" rx="6" fill="#fdfcf8" stroke="#1e293b" stroke-width="1.5"/><text x="123" y="445" font-size="15" font-weight="700" fill="#1e293b">Tonight’s edition record</text><text x="123" y="464" font-size="12.5" fill="#5b6677">What the site, slides and email read</text><path d="M190 120V262" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><text x="198" y="150" font-size="12.5" font-weight="400" text-anchor="start" fill="#1e293b">reporting</text><path d="M310 120V262" fill="none" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" marker-end="url(#k)"/><text x="302" y="212" font-size="12.5" font-weight="400" text-anchor="end" fill="#1e293b">guidance</text><path d="M110 294H56V122" fill="none" stroke="#d81f48" stroke-width="2" stroke-linejoin="round" marker-end="url(#kr)"/><text x="66" y="172" font-size="12.5" font-weight="600" text-anchor="start" fill="#d81f48">A calendar fix:</text><text x="66" y="188" font-size="12.5" font-weight="600" text-anchor="start" fill="#d81f48">new wording, a</text><text x="66" y="204" font-size="12.5" font-weight="600" text-anchor="start" fill="#d81f48">new item, the list</text><path d="M390 294H444V122" fill="none" stroke="#d81f48" stroke-width="2" stroke-linejoin="round" marker-end="url(#kr)" stroke-dasharray="6 4"/><text x="434" y="172" font-size="12.5" font-weight="600" text-anchor="end" fill="#d81f48">A rule: the memo</text><text x="434" y="188" font-size="12.5" font-weight="600" text-anchor="end" fill="#d81f48">bot drafts it, the</text><text x="434" y="204" font-size="12.5" font-weight="600" text-anchor="end" fill="#d81f48">editor adds it</text><path d="M250 324V418" fill="none" stroke="#d81f48" stroke-width="2" stroke-linejoin="round" marker-end="url(#kr)"/><text x="262" y="364" font-size="12.5" font-weight="600" text-anchor="start" fill="#d81f48">A cut, a rewrite, a link:</text><text x="262" y="380" font-size="12.5" font-weight="600" text-anchor="start" fill="#d81f48">stays in this edition</text></svg>
<figcaption class="rf-image-caption mt-3 text-xs text-slate-500">Fixes persist as long as we need to keep them: A draft edit stays in tonight’s edition, a calendar correction is saved to the news database for later editions, and editing rules reach the wiki when the editor decides to add them.</figcaption>
</figure>

I have the final say on the shape and content of the newsletter at this stage: I can promote a story that the ranking algorithm undervalued, cut a noisy cluster, combine two developments or supply a source we didn’t collect. I can also ask the memo bot to make a recommendation about the roundup and then edit that recommendation. Once the plan is locked, the next program is there to execute it, not to reopen the argument about what belongs in the issue.

## Composing the edition

The composer starts from the approved plan and pulls in the article text and links for the selected stories. It can also use up to four recent English editions. That gives it a chance to recognize what the reader will see as a follow-up instead of reintroducing the whole story, and to connect a new development to something the reader has already seen. This is where it’s worth giving the composer more source material: time spent getting the right reporting into the input is often time I don’t have to spend untangling the draft.

The composer checks the links in the draft against the URLs it was given. That catches an invented URL, but it can’t tell me whether a sentence is true. For that I do a verification round: I read the draft against the reporting, and an AI validator checks the claims, too.

Take the [December 2 edition](https://immigrationdaybook.com/en/2026-12-02). CBS Texas reported on Dallas County’s agreement with ICE. Univision Houston reported on a separate agreement in Harris County. This is what the language-neutral corpus buys me: I could put the two local accounts side by side for readers of either edition. But the draft called Harris County “neighboring.” I flagged that when I read it: Dallas and Harris counties don’t share a border. The AI validator flagged it too. Both source links were in order; it was the word connecting the stories that I needed to cut.

<figure class="mx-auto my-8" style="max-width: 36rem">
  <picture>
    <source media="(max-width: 640px)" srcset="/images/daybook-promptql/chat-neighboring-m.png" />
    <img
      src="/images/daybook-promptql/chat-neighboring.png"
      alt="The memo bot reports that the English draft is ready and flags that the lead calls Harris County “neighboring,” though Harris and Dallas counties don’t border each other. David Eads replies that he saw it too."
      class="w-full rounded border border-slate-200"
      loading="lazy"
      decoding="async"
    />
  </picture>
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">The “neighboring” flag on Dec. 2, and my reply.</figcaption>
</figure>

I edit the draft for substance, language, emphasis and links. If I cut a section, the system shouldn’t restore it to satisfy a template. If I add a link from outside the corpus, it should stay in the edition. The version I’ve edited is the one we work from, not a fresh model rewrite of it. Without that rule, every composition will change the language and links, which is a recipe for instability and recurring mistakes.

None of the checks rewrites anything. The link check is code: every address in the draft has to be one the composer was given, exactly as stored. It doesn’t open the links or judge what they support. When we first built it, it flagged 33 links in one draft. Thirty-two were real articles the check didn’t know about and one was an address the model had mangled. Now it accepts everything the composer was given, and what it flags is worth a look. The AI check isn’t a program. It’s a round I ask for in the memo bot: the model looks for the primary source behind a claim, the ruling or the rule or the agency’s notice, and runs searches on what it can’t trace. Both hand me a list, not a corrected draft. A factcheck system that repairs copy on its own is one more writer I’d have to edit. Publishing only checks the record’s shape, that the fields and links are well-formed, never the words.

Fact-checking could be a program, and I admire the assertion frameworks people are building. But would one catch “neighboring”? Only if it read that word as a statement of fact. When I tried rigid, programmatic checks, they got hairy and could loop for a long time. The memo bot’s check runs on rules more than structure, and sometimes I steer it. A good model with the corpus, the sources’ full text and an editor’s guidance does a pretty good job.

The [Spanish edition](https://immigrationdaybook.com/es/2026-12-02) starts from the final English record. It’s the same edition, not a second selection of stories based on what we found in Spanish. The stories, their order and their sources should match; the sentences don’t need to track the English word for word. I can edit the Spanish directly. In the December 2 edition, for instance, I changed a headline to say *proyecto de ley* rather than *ley*: the bill had passed the House, but it wasn’t law. That correction belongs in the Spanish headline, not in a round trip through the English.

## The calendar

A comment deadline, a court date or the day a rule takes effect is often the most useful thing we can give readers. It also needs a different workflow from a story. The ingester keeps a set of watch items. Each has a date, a source and a plain-language summary in English and Spanish, plus a short line for the carousel. We don’t ask the composer to reconstruct the calendar from that night’s stories.

I maintain a standing slate as dates come up or change. At publication, the system adds the slate’s live items for the next 30 days and records which ones ran.

Suppose a hearing moves. If I only change the date in tonight’s draft, tomorrow’s calendar will still have the old date. Instead I ask the memo bot to fix the calendar itself. PromptQL sends the change through the ingester’s calendar API: corrected wording for an item, or a new item with the new date and the old one taken off the list. The ingester saves it, and the next edition and its calendar slide use it without my entering it again.

## Publishing: web first, then social, then email

A finished edition is a structured record for each language: the title, the Markdown body, the calendar entries and the fields the email and social deck need. Publishing writes that record to cloud storage. The website reads it when someone opens the edition; there’s no site deployment for each issue. I can look at the live page, spot a problem and publish a correction before I post it anywhere else.

The useful thing about having a finished record is that it isn’t trapped in the email platform. The website, archive and carousel can all read the same approved material. If we want another format later, we don’t have to ask a model to recreate the issue from memory or scrape the copy out of our own newsletter.

## The carousel

The social posts go next, after I’ve reviewed the rendered slides and given the go-ahead. Once the actual post links are back, the memo bot uses them to prepare the English email as an unscheduled draft in Kit. Scheduling is a separate decision. On December 2, after the draft was ready, I asked the memo bot to schedule it for 9:30 a.m., and it did. There’s no automatic send when I publish. The Spanish edition goes to the website and social; there’s no Spanish email in this workflow.

<figure class="mx-auto my-8" style="max-width: 36rem">
  <picture>
    <source media="(max-width: 640px)" srcset="/images/daybook-promptql/chat-schedule-m.png" />
    <img
      src="/images/daybook-promptql/chat-schedule.png"
      alt="David Eads asks the memo bot to schedule the Kit draft for 9:30. The memo bot replies that the English Daybook email is scheduled for 9:30 a.m. Bogotá time."
      class="w-full rounded border border-slate-200"
      loading="lazy"
      decoding="async"
    />
  </picture>
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">Scheduling the email is its own request.</figcaption>
</figure>

<figure class="mx-auto my-8" style="max-width: 28rem">
  <picture>
    <source media="(max-width: 640px)" srcset="/images/daybook-promptql/kit-email-m.png" />
    <img
      src="/images/daybook-promptql/kit-email.png"
      alt="The Dec. 2 Immigration Daybook email as it appears in Kit, with links to the web edition and the Instagram edition above the first story."
      class="w-full rounded border border-slate-200"
      loading="lazy"
      decoding="async"
    />
  </picture>
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">The Dec. 2 email in Kit. The links at the top point to the web edition and the Instagram post.</figcaption>
</figure>

The carousel goes to Instagram and Facebook in English and Spanish. It carries the day’s top stories, a 287(g) map, the calendar and a link back to the edition. When I publish to the web, a GitHub Action renders the slides from the published record in a headless browser. Rendering doesn’t need another model call.

The story slides are written with the edition: a headline, a couple of sentences and the names of the outlets that did the reporting. There’s no need for “CNN reports that…” when the sources are listed right underneath. The [287(g) Watch](https://287g.recoveredfactory.net) slide uses our tracker to map agencies that signed new agreements and show how long it’s been since ICE last updated its public list. The two measures aren’t interchangeable: a quiet stretch on the federal list doesn’t necessarily mean nobody signed. The calendar slides use the short lines from the watch items. The closing slide is fixed.

Sometimes a document shows the change better than we can describe it. I can give the renderer a PDF and the line I want readers to see. It finds that line, crops around it so there’s a little context and highlights the words. I pick at most one document per edition. If I don’t have one worth showing, I stick with text set large enough to read on a phone.

The memo bot shows me the actual rendered deck: every slide’s words, in order, with a link to its image. I can reply with an edit by slide number. Republishing updates the deck from the same record. Then I say “broadcast.” I still add music by hand in the Instagram app. It’s a small reminder that the most efficient workflow isn’t always the one that automates the last click.

<figure class="mx-auto my-8" style="max-width: 48rem">
  <picture>
    <source media="(max-width: 640px)" srcset="/images/daybook-promptql/deck-m.png" />
    <img
      src="/images/daybook-promptql/deck.png"
      alt="The rendered carousel preview beside the conversation: each slide’s headline, text and sources in order, with a link to its image."
      class="w-full rounded border border-slate-200"
      loading="lazy"
      decoding="async"
    />
  </picture>
  <figcaption class="rf-image-caption mt-2 text-xs text-slate-500">The deck preview includes copy and image previews.</figcaption>
</figure>

## Why build it this way?

The bigger advantage is scope. We can follow national and local outlets, both languages, government documents and publications that cover a particular industry or corner of the law. The reporting doesn’t all reach us through the same national outlets, and it doesn’t have to wait for a local story to go national before it shows up in the memo. When a claim seems to be everywhere, we can look for the source it traces back to and ask whether the outlets repeating it did any reporting of their own.

The system can help surface those patterns. It can’t settle them. A cluster of stories is a reason to look, not a count of independent confirmations. And the scope of the database is still bounded by the outlets and queries we watch, what the search services return and what we can extract from their results. That’s another reason the source links matter. I want to be able to see what we found and what we relied on, rather than take a ranking as a verdict.

In practice it feels less like an automated writer and more like a very fast, unusually well-read research team. The part I’d miss is the ability to argue with it, ask to see a source, move a procedural story up and make that judgment stick. Editorial judgment isn’t a defect to be automated away.

## The challenges of doing this every night

Of course, we continue to run into challenges, many of which we now have some ideas about how to tackle.

If we were building something for your organization, I’d start with a question about the work first: what do your people have to piece together by hand every week?

For me it’s immigration coverage. For a support team it might be figuring out which customer complaints trace back to the same product change. The useful part of PromptQL in either case is that we can bring the records together, teach it the distinctions your team cares about and show the evidence to the person who has to make the call.

But that requires tuning, and our journey is instructive.

**We outgrew our first news scanner.** We started by scanning the news inside PromptQL with Exa and other search tools. It was a good way to figure out which searches turned up original reporting and which mostly turned up copies. PromptQL is built to connect data and tools; it can replace a sizable part of an organization’s software stack. But once we knew what we wanted to collect every night, we were using a multitool for a job that needed one really good tool. We built the dedicated ingester, and it cost us a lot less to run those scans. I still use PromptQL where I want the tools together: in the memo bot, where I can look up an article, check yesterday’s edition and fix a calendar entry in the same conversation.

**Then there was the cost of running the memo bot.** Moving the scans didn’t change what it cost to turn the results into an edition. The first memo bot we built could write dozens of one-off scripts in a night, including for jobs it had done the night before. We put two of those recurring jobs into saved programs: one prepares the memo, the other composes the draft. A standard memo or draft pass takes one model call. Spanish takes a separate pass, and the back-and-forth while I edit still uses the model. I’d rather spend those calls checking a claim than figuring out again how to fetch yesterday’s issue.

**The models keep changing, and each one has a job.** The architecture has been through several iterations and combinations of models: Opus 5, GPT-5, then GPT-6, even some Kimi. We had good luck with GPT-6.2 Sol composing and Opus 5.5 reviewing, and Sol has been a good all-around reviewer when it isn’t also the composer. Gemini 4 Argon is our current favorite for writing the memo and composing the draft. Sol reviews and handles my edits, and Luna takes the rote publishing tasks.

**Whose model account pays for the work?** As a freelancer, I’ve worked with clients who already had a model contract or a grant to cover API calls. Asking them to pay for those calls a second way was a real obstacle. Happily, PromptQL now [offers “Bring your own models” on its Custom plan](https://promptql.io/pricing).

**The workflow has to be inspectable.** When something breaks, I need to be able to look at the saved program and the run that produced the output, not just read an explanation in chat. And a one-off edit shouldn’t turn into a general rule without my say-so. If I take a source out tonight, that may be a judgment about one article, not a ban on the outlet. I want the edit to stick in this edition without having to undo it for the next hundred.

## What else can we do with the database?

We built the database and wiki as an internal research tool. I wanted a better view of the immigration system and a way to ask questions about its coverage: how a claim moves from an official statement into the press, what local outlets see that national ones miss, which institutions get sustained attention and which mostly show up when something goes wrong. Turning it into a public newsletter was a short hop once the research system was finding useful things and we had a place to edit and publish them.

The database can support more than the daily edition: timelines of a policy as it changes, source maps for other reporters, or briefings that follow a single beat across regions. The calendar is another example. The free edition shows a short horizon; a longer view might be worth paying for if you work in immigration law and need to plan farther ahead. That’s a possibility to test, not something we already offer.

We can now analyze more than 100,000 stories related to immigration published since August. That lets me go back through months of coverage in English and Spanish when I suspect an inaccurate claim has been repeated more often than it’s been checked.

We’re reporting on one of those claims now. It appears to be misinformation, and nearly every English-language account we’ve found that mentions it treats it as fact. The database lets us trace who said it first, who repeated it and whether anyone offered evidence for it. That’s where the reporting starts.
