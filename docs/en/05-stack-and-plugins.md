> 🇧🇷 Portuguese version: [`05-stack-e-plugins.md`](../pt-BR/05-stack-e-plugins.md)

# 05 — Stack and plugins

> **What this document decides:** which plugins go into an LLM-maintained Obsidian vault, which stay out, and **on what evidence** — not on taste.
> **Research cutoff date:** 2026-07-26. Every maintenance figure was read on that date, from the GitHub API and from the official `community-plugins.json` / `community-plugin-stats.json` files in the `obsidianmd/obsidian-releases` repository.
> **Re-read before trusting.** Plugin health is perishable data. A plugin that looks alive today may be looking for a maintainer in six months — which is exactly what happened to two of the plugins rejected here.

---

## 1. The criterion: maintenance, not preference

An LLM-maintained vault has one characteristic that changes the math of plugin selection: **nobody is watching**. The agent writes hundreds of files, and a plugin that breaks silently on an Obsidian update is only discovered when someone opens a panel and sees raw text.

So this kit's yardstick has three questions, in this order:

1. **Does the format outlive the plugin?** If the plugin dies tomorrow, is the file still readable? Markdown and YAML survive. Binary/proprietary formats do not.
2. **Is the plugin alive?** Date of the last release and the last push, not download count. Downloads are historical weight, not a sign of life.
3. **Is it core?** A core plugin is maintained by Obsidian alongside the app. It's the only dependency that doesn't rot on its own.

The practical result: **the vault's core is core plugins; community plugins are replaceable periphery.**

### What changed in 2026

Until 2024 this yardstick was impossible to apply, because native Obsidian had no query layer — it was Dataview or nothing. **Bases**, core since Obsidian 1.9 and mature in 1.10, closed that gap. It's the reason this document can recommend an almost entirely native stack.

**Version baseline:** stable 1.12.7, beta 1.13.3.
❓ *Not verified:* whether there was a stable release between April and July 2026 — the official file points to 1.12.7 (2026-03-23) and there was no new entry on GitHub. **Treat 1.12.7 as a floor, not a ceiling.**

> ⚠️ **Real version floor for the recommended stack:** Templater requires `minAppVersion 1.12.2`, and Bases only exists from 1.9 onward. **Obsidian ≥ 1.12.2, desktop.** Below that, Templater won't load and `.base` files open as raw text.

---

## 2. The decision table

Verdict, exact ID and maintenance status. The IDs are the ones that go into `community-plugins.json` — getting the ID wrong is the most common installation failure.

### Core (core plugins — nothing to install)

| Plugin | `id` | What it's for | Verdict | Maintenance | Link |
|---|---|---|---|---|---|
| **Bases** | `bases` | Database-like views over your notes (table, cards, list, map) | ✅ **ESSENTIAL** | Core — maintained by Obsidian, evolved in 1.9 and 1.10 | <https://obsidian.md/help/bases> |
| **Canvas** | `canvas` | Visual board in an open format (JSON Canvas 1.0) | ✅ **ESSENTIAL** | Core + public spec | <https://obsidian.md/help/plugins/canvas> · <https://jsoncanvas.org/spec/1.0/> |
| **Daily notes** | `daily-notes` | Journal in `{{DIARIO}}/YYYY-MM-DD.md` | ✅ **ESSENTIAL** | Core | <https://obsidian.md/help/plugins/daily-notes> |
| **Properties** | `properties` | Typed frontmatter editor — the vault schema lives here | ✅ **ESSENTIAL** | Core | <https://obsidian.md/help/editing-and-formatting/properties> |
| **Backlinks / Outgoing links** | `backlink` · `outgoing-link` | The link mesh, which is what makes a wiki a wiki | ✅ **ESSENTIAL** | Core | <https://obsidian.md/help/linking-notes-and-files/internal-links> |
| **Global search / Switcher / Tag pane / Outline / Graph** | `global-search` · `switcher` · `tag-pane` · `outline` · `graph` | Navigation and retrieval | ✅ **ESSENTIAL** | Core | — |
| **File recovery** | `file-recovery` | Local snapshots — a second safety net beyond git | ✅ **ESSENTIAL** | Core | — |
| **Templates** | `templates` | Native templates, 3 variables (`{{title}}`, `{{date}}`, `{{time}}`) | 🟡 **OPTIONAL** | Core | <https://obsidian.md/help/plugins/templates> |

The core `templates` plugin only belongs in the minimal stack. Anyone installing Templater doesn't need it — and keeping it enabled alongside Templater creates the collision described in section 8.

### Community — inside the stack

| Plugin | `id` | What it's for | Verdict | Maintenance (2026-07-26) | Link |
|---|---|---|---|---|---|
| **Obsidian Git** | `obsidian-git` | Local auto-commit of the vault. Undo for the LLM's work. | ✅ **ESSENTIAL** | 🟢 Alive — release 2.38.6 on 2026-07-05, push 2026-07-26 | <https://github.com/Vinzent03/obsidian-git> |
| **Templater** | `templater-obsidian` | **Folder Templates:** creating a note in a typed folder applies the right schema automatically | ✅ **ESSENTIAL** | 🟢 Alive — release 2.24.3 on 2026-07-24, push 2026-07-26 | <https://github.com/SilentVoid13/Templater> |
| **Linter** | `obsidian-linter` | Normalizes Markdown and frontmatter — the vault's `prettier` | ✅ **ESSENTIAL** | 🟢 Alive — release 1.33.0-rc-1 on 2026-07-20 | <https://github.com/platers/obsidian-linter> |
| **Local REST API with MCP** | `obsidian-local-rest-api` | Exposes the vault as an MCP server: the agent operates **inside** Obsidian | ✅ **ESSENTIAL** | 🟢 Alive — push 2026-07-25 | <https://github.com/coddingtonbear/obsidian-local-rest-api> |
| **Claudian** | `realclaudian` ⚠️ | Brings **Claude Code/Codex inside Obsidian**: side chat, inline edit with diff, plan mode. It is the agent's UI — **not** an embedded chat. | 🔵 **RECOMMENDED with conditions** — see 5b | 🟢 Alive — release 2.0.41 on 2026-07-24, push 2026-07-26; 1.54M downloads | <https://github.com/YishenTu/claudian> |
| **Web Clipper** | *(browser extension, not a plugin)* | Captures web pages as Markdown with frontmatter already filled in | ✅ **ESSENTIAL** | 🟢 Official from Obsidian — push 2026-07-24 | <https://obsidian.md/clipper> |
| **Tasks** | `obsidian-tasks-plugin` | **Queryable syntax for what's pending:** due date, priority, recurrence and aggregate queries inside the notes | ✅ **ESSENTIAL** | 🟢 Alive — release 8.3.0 on 2026-07-23, push 2026-07-24 | <https://github.com/obsidian-tasks-group/obsidian-tasks> |
| **Excalidraw** | `obsidian-excalidraw-plugin` | **Spatial knowledge:** a diagram of an area, funnel or process saved as `.excalidraw.md` — inside the vault, versioned and linkable | ✅ **ESSENTIAL** | 🟢 Alive — release 2.25.3 on 2026-07-09, push 2026-07-26 | <https://github.com/zsviczian/obsidian-excalidraw-plugin> |
| **QuickAdd** | `quickadd` | *Capture* and *Template*: fast human entry point | 🔵 **RECOMMENDED** | 🟢 Alive — release 2.19.1 on 2026-07-11, push 2026-07-26 | <https://github.com/chhoumann/quickadd> |
| **Find orphaned files and broken links** | `find-unlinked-files` | Report of orphaned pages and broken links — input for the lint | 🔵 **RECOMMENDED** | 🟢 Alive — push 2026-07-26 | <https://github.com/Vinzent03/find-unlinked-files> |
| **Advanced URI** | `obsidian-advanced-uri` | `obsidian://` URIs for external automation | 🔵 **RECOMMENDED** | 🟢 Alive — push 2026-07-26 | <https://github.com/Vinzent03/obsidian-advanced-uri> |
| **Omnisearch** | `omnisearch` | BM25-ranked search, typo-tolerant | 🟡 **OPTIONAL** | 🟢 Alive — release 1.29.3 on 2026-05-24, push 2026-07-23 | <https://github.com/scambier/obsidian-omnisearch> |
| **Tag Wrangler** | `tag-wrangler` | Rename/merge tags, updating the whole vault | 🟡 **OPTIONAL** | 🟠 Stalled — last push 2025-05-14 | <https://github.com/pjeby/tag-wrangler> |
| **Dataview** | `dataview` | Inline fields and DQL — **escape hatch**, with JS disabled | 🟡 **OPTIONAL** | 🟠 **Stagnant** — last release 0.5.70 on **2025-04-07** | <https://github.com/blacksmithgu/obsidian-dataview> |

> **Verdict change on record (2026-07-26).** Tasks moved up from 🔵 RECOMMENDED and Excalidraw from 🟡 OPTIONAL — **both are now ESSENTIAL.** The reasoning is neither preference nor popularity: it is the **function of the vault**, developed in section 3.5. Both pass the three questions of the ruler in section 1 (the format outlives the plugin, the plugin is alive, the dependency is replaceable), so the promotion adds no structural risk to the stack.

### Community — outside the stack

| Plugin | `id` | What it's for | Verdict | Maintenance (2026-07-26) | Link |
|---|---|---|---|---|---|
| **Calendar** | `calendar` | Sidebar calendar widget for navigating dailies | 🔴 **AVOID** | 🔴 **Abandoned** — last push **2024-06-22**; last tagged release is `2.0.0-beta.2`, from **2021-04-20** | <https://github.com/liamcain/obsidian-calendar-plugin> |
| **Kanban** | `obsidian-kanban` | Kanban boards in Markdown | 🔴 **AVOID** | 🟠 Last release **2.0.51 on 2024-05-31**; **548 open issues**; README says it is **looking for a maintainer** | <https://github.com/obsidian-community/obsidian-kanban> |
| **Periodic Notes** | `periodic-notes` | Daily/weekly/monthly notes | 🔴 **AVOID** | 🔴 **Abandoned** — release `1.0.0-beta.3` from **2022-04-14**, push 2024-08-23 | <https://github.com/liamcain/obsidian-periodic-notes> |
| **Notebook Navigator** | `notebook-navigator` | Daily-notes calendar + temporal grouping — **inside a file-explorer replacement** | 🟡 **Named ESCAPE HATCH** — only if section 4b isn't enough | 🟢 **Excellent** — 3.2.4 on 2026-07-20, push 2026-07-26, **124 issues closed in 60 days** | <https://github.com/johansan/notebook-navigator> |
| **Calendar Bases** | `calendar-bases` | Calendar view **for Bases itself** (uses the Bases API) | 🟡 **Re-evaluate at 1.0** | 🟡 `0.2.8` on 2026-04-06 · **0 commits in 90 days** | <https://github.com/edrickleong/obsidian-calendar-bases> |
| **Journals** | `journals` | Declared successor to Daily Notes + Periodic Notes | 🔴 **AVOID** | 🟠 Release from **2025-08**; `main` frozen since **2026-01-01**; 63 open issues. Requires **disabling the core Daily Notes plugin** | <https://github.com/srg-kostyrko/obsidian-journal> |
| **Datacore** | — | Dataview's successor, 10× to 100× faster | 🔴 **AVOID for now** | Version **0.1.29**, self-declared *work-in-progress* | <https://github.com/blacksmithgu/datacore> |
| **Metadata Menu** | `metadata-menu` | Enforces schema and types on frontmatter, with validation | 🔴 **AVOID in this case** | Alive, but creates a **second source of truth** about the schema | <https://github.com/mdelobelle/metadatamenu> |
| **Janitor** | `janitor` | Maintenance sweep with **bulk deletion** | 🔴 **AVOID** | Alive (release 1.1.3 on 2026-05-03), but **destructive** | <https://github.com/Canna71/obsidian-janitor> |
| **Style Settings** | `obsidian-style-settings` | UI for a theme's CSS variables | 🟡 Only if the theme requires it | 🟠 Last release **1.0.9 on 2024-08-24** | <https://github.com/obsidian-community/obsidian-style-settings> |
| **Copilot** | `copilot` | LLM chat inside Obsidian | 🟡 Redundant | Alive | <https://github.com/logancyang/obsidian-copilot> |
| **Smart Connections** | `smart-connections` | Related notes by semantic similarity | 🟡 Redundant | Alive | <https://github.com/brianpetro/obsidian-smart-connections> |

Copilot and Smart Connections are redundant for a reason specific to this kit: **the vault is already operated by an external agent more capable than any embedded chat.** The only real gain would be Smart Connections surfacing connections the agent wouldn't think to look for — at the cost of generating embeddings for the whole vault and maintaining a parallel index nobody audits.

> ⚠️ **That argument does not apply to Claudian, and the difference is categorical.** Copilot and Smart Connections are embedded chats: smaller models with vault context, competing with the external agent. Claudian **does not compete with the external agent — it is the external agent**, opened as a subprocess, with a window inside Obsidian. Not the same category of thing, which is why it gets a different verdict. See section 5b.

❓ **Not verified:** the privacy policy of either, whether they send vault content to external APIs by default, and the cost. **Check before pointing either of them at a vault with sensitive data** — data-protection obligations are yours, not the plugin's.

---

## 3. The three rejections that hurt

Rejecting a popular plugin demands justification. The three below appear in practically every Obsidian tutorial you'll find.

### Calendar — abandoned, and there is no living successor

Last push to the repository: **2024-06-22**. More than two years. The last tagged release on GitHub is from **April 2021**. The 2.9 million downloads are accumulated historical weight, not a sign of life.

Worse than the date: Calendar's own README declares that the weekly notes feature was **deprecated and moved to Periodic Notes** — *"In the future, the functionality will be removed from the Calendar plugin."* And **Periodic Notes is equally abandoned**: last release in April 2022, last push in August 2024.

**In other words: Calendar points to a successor that also died.** It's an unmaintained plugin that participates in **file creation** — the worst possible category of technical debt in an automated vault.

This rejection weighs more now that the **journal is mandatory** in the kit. Temporal navigation stopped being a comfort and became a core function — which is why the full answer ("what to use instead") gets its own section: **4b**.

#### "But there's a maintained fork" — there isn't

That's the standard forum answer, and it does not survive verification. On 2026-07-26 I swept, via the GitHub API, **every fork of `obsidian-calendar-plugin` pushed after June 2025**. There are dozens, and the most starred has **4 stars** — every other one has zero. They're personal copies, not community maintenance.

And the test that settles it: **none of them is in the official community registry.** I searched by name for `calendar-remastered`, `obsidian-calendar-plugin-remastered` and `timely` in `community-plugins.json` — **none of the three exists**. Same check on the Periodic Notes forks: 13 pushed since June 2025, max stars = 1, **none published**.

Community rescues **do happen** in this ecosystem — `full-calendar-remastered`, `timelines-revamped` and `seafile-continued` are all in the registry and all alive. **Calendar simply never got its own.** Sideloading a 0-star fork into an LLM-operated vault swaps an abandoned plugin for one that is abandoned *and* unaudited.

> 📌 **Recorded so the discussion doesn't repeat.** When someone asks "isn't there a maintained fork?", the answer is: **no, and it was verified in the registry, not in hearsay.** If one ever exists, it will show up in `community-plugins.json` — that's where you check, not the forum.

#### And the calendar plugins that *are* alive?

They exist, and all were verified on 2026-07-26. **None enters the stack** — each for a different reason:

| Plugin | `id` | Verified maintenance | Why it stays out |
|---|---|---|---|
| **Notebook Navigator** | `notebook-navigator` | 🟢 **Excellent** — 3.2.4 on 2026-07-20, push 2026-07-26, **124 issues closed in 60 days** against 11 open | Covers the whole function. But the manifest declares the real scope: *"**replace the default file explorer**"*. That's the entire sidebar, not a widget. **It is the named escape hatch in section 4b** — not the default recommendation. |
| **Calendar Bases** | `calendar-bases` | 🟡 0.2.8 on 2026-04-06 · **0 commits in 90 days** | **Ideal architecture:** it uses the Bases API, so it creates no parallel format — it just adds one more view `type:` to the `.base`. But it's at `0.2.x`, stalled for ~3.5 months, and duplicates an already-planned core feature. **Re-evaluate if it reaches 1.0.** |
| **Journals** | `journals` | 🟠 Release from **2025-08**; `main` frozen since **2026-01-01**; **63 open issues, 1 closed in 60 days** | ⚠️ **The recent push is misleading:** all 2026 activity is on a `v3-ai` branch, not on `main`. It's being rewritten, not maintained. **And the README tells you to disable the core Daily Notes plugin** — swapping core for a community plugin mid-rewrite is the worst possible trade here. |
| **Prisma Calendar** | `prisma-calendar` | 🟢 2.20.1 on 2026-06-09 | **Freemium** — and the Bases integration is precisely the **paid** part, with online license verification. It also solves *planning*, not journal navigation. |
| **Chronology** | `chronology` | 🟡 1.1.16 on 2026-05-03 | Sidebar calendar by creation/modification date, with a heatmap. **No detectable license** (`NOASSERTION` from the API) and **a full year stalled** between 1.1.14 and 1.1.15. |
| **Daily notes calendar** | `daily-note-calendar` | 🟡 2.8.0 on 2026-04-12 · 0 commits in 90 days | A direct, honest Calendar replacement — which stopped right after an intense April cycle. |
| **Full Calendar Remastered** | `full-calendar-remastered` | 🟢 0.13.5 on 2026-07-21 | A successful rescue of Full Calendar. But it's an **events/ICS/Google** calendar, not journal navigation. **Out of scope** — listed here only so it doesn't come back as a suggestion. |

#### The data point that settles it: core already claimed this

Obsidian's **official roadmap** (<https://obsidian.md/roadmap/>) lists **"Display files as an interactive calendar"** — the calendar view for Bases — at the **Planned** stage. The Kanban view for Bases is already **Active**, ahead of it in the queue. For pacing context: Map view, List view, grouping, summaries and the **Bases API** all shipped in Nov 2025, and Bases search in Feb 2026.

*Planned* has no date, and it's no reason to sit and wait. But it is a reason **not to adopt an external dependency now**: any calendar plugin installed today is a bet against a function core has **publicly declared it will absorb**. The day the native view ships, the plugin becomes debt to remove and its configuration becomes a migration.

> 📌 **This is the strongest argument in the decision, and it's written here on purpose.** Six months from now someone will reopen "why doesn't the kit have a calendar?". The answer is not "we don't like plugins" — it's **verified maintenance + core roadmap**. If the native view ships, this whole section expires and must be rewritten.

**What to use instead:** section **4b**, with the ready-made `.base`.

❓ **Not verified:** whether Calendar still works on Obsidian 1.12/1.13. Probably yes. But "probably still works" is not a stack criterion.

### Kanban — looking for a maintainer, with 548 open issues

Last release: **2.0.51, on 2024-05-31**. The README states verbatim: *"The Kanban plugin is looking for new maintainers."* There are **548 open issues** against 4,427 stars, and the repository moved from `mgmeyers/` to the `obsidian-community/` organization — which is a rescue attempt, not a sign of health.

The point in its favor is real and worth recording: **the board format is Markdown.** If the plugin dies, you still have a readable file — nothing is lost. That downgrades the risk from "data loss" to "loss of rendering".

Even so: **it's not where you put an operational pipeline.** A **Base with a `cards` view grouped by a `status` property** delivers the essentials with zero external dependency, and is editable inline.

### Dataview — stagnant, and Bases took over

Last release: **0.5.70, on 2025-04-07.** More than fifteen months. Last commit in the repo: 2025-11-17. In that interval Obsidian shipped three major versions and introduced an entire native query system.

The author is working on **Datacore**, which he describes as a *"work-in-progress successor to Dataview with a focus on UX and speed"*. It's at version **0.1.29**. Promising, and explicitly not ready.

Dataview **still works** and is still more expressive than Bases in specific areas — inline fields (`field:: value` in the middle of the text) and computed text inside a paragraph (`= this.field`) have no native equivalent. But it has been on minimal maintenance for over a year.

**The kit's rule: don't build the vault's core on top of it.** Dataview goes in as a targeted escape hatch, marked as technical debt, with JavaScript disabled (section 7).

#### Bases or Dataview — the decision table

| Situation | Use |
|---|---|
| Panel, table or gallery of notes filtered by frontmatter | 🟢 **Bases** |
| Needs to work well on mobile | 🟢 **Bases** (native, fast) |
| The **LLM must generate and maintain** the query | 🟢 **Bases** (declarative YAML, parseable) |
| Needs to survive three years without maintenance | 🟢 **Bases** (core) |
| You want to edit values inline in the table | 🟢 **Bases** |
| You need inline fields (`field:: value` in the body text) | 🟠 **Dataview** |
| You need computed text inside a paragraph | 🟠 **Dataview** (`= this.field`) |
| Query at the block, section or task level | 🟠 **Dataview** (`TASK`) or the Tasks plugin |
| A calculation the Bases formula language doesn't cover | 🟠 **Dataview** |
| Anything at all | 🔴 **DataviewJS — last resort, and see section 7** |

The two coexist without conflict: they read the same frontmatter.

### If you already have these plugins installed

Nothing here requires immediate uninstallation. An abandoned plugin doesn't wreck the vault overnight — it stops keeping up with the app's changes. Migration happens in stages:

| Situation | What to do |
|---|---|
| **Calendar installed and you use the widget** | You can keep it, **knowing it is accepted technical debt**. Never move anything critical into it — in particular, don't use weekly-note creation, which the author has already deprecated. |
| **Calendar installed and you barely use it** | Disable it. Core Daily notes already covers it. Nothing breaks: dailies are ordinary Markdown files. |
| **Kanban with boards in use** | Keep the existing boards — the file is Markdown and stays readable. **Don't create new boards.** Migrate active flows to a `cards` Base grouped by `status`, one at a time. |
| **Dataview with many DQL queries** | Gradual migration. Start with the most-consulted panels: each `TABLE ... FROM ... WHERE` becomes a `table` view in a Base. Keep Dataview installed while any live DQL remains. |
| **Dataview with `dataviewjs` blocks** | **Priority.** Every DataviewJS block is an active execution vector (section 7). Migrate those first, then turn the flag off globally. |
| **Periodic Notes installed** | Disable it. Abandoned since 2022 and it touches file creation. |
| **Metadata Menu installed** | Decide who owns the schema. If the LLM maintains the schema through the templates and the vault manual, Metadata Menu is a second source of truth it doesn't read. **Two sources of truth about the schema is worse than one imperfect source.** |

**Before any removal:** commit the vault. Uninstalling a plugin doesn't delete files, but it does delete the rendering — and it's good to be able to go back.

---

## 3.5. The two promotions — Tasks and Excalidraw

A plugin becomes essential in this kit when the vault **loses an entire function** without it. Not a matter of taste, not a matter of how many people use it: a matter of what stops existing. Both cases below cleared that bar.

### Tasks — what turns a journal into an instrument of continuity

The vault isn't only there to store what happened. Half its value is in the opposite question: **what is pending, and what comes next.** A vault that only looks backwards is a well-organized dead archive.

Without a queryable task syntax, "pending" becomes **loose text**. The sentence *"still need to confirm the budget with Ana"* sits inside a meeting note from three weeks ago. It is recorded — and it is lost. Nobody finds what they don't know to search for, and the LLM has no way to tell that sentence apart from any other sentence on the same page. The only way to find it again is to re-read the whole meeting, which is exactly the work the vault existed to eliminate.

Markdown's native checkbox solves half the problem: it gives the visual marker, but not **when**, not **how important**, not **again when**. What Tasks adds is the four missing pieces:

| What it gives | Syntax | Why it changes the vault |
|---|---|---|
| **Due date** | `📅 2026-08-14` | A pending item without a date isn't pending, it's an intention. With a date, it enters a queryable timeline. |
| **Priority** | `⏫` `🔼` `🔽` | Thirty open items with no ordering are worth the same as none. |
| **Recurrence** | `🔁 every week` | What repeats stops depending on someone remembering to recreate the line. |
| **Aggregate query** | ` ```tasks ` block | **This is the decisive piece.** Tasks live scattered across the pages where they make sense — the meeting, the project, the process — and are **read together**, in a single panel, without being moved anywhere. |

That last point is the structural argument, and it deserves to stand apart. Without aggregate queries you are forced to choose between **context** (the item lives where it was born, and nobody sees it) and **visibility** (the item lives in a central list, and loses the reason it exists). Tasks dissolves the choice: write where it was born, read where you need it.

There is also a gain specific to an LLM-maintained vault. The automatic dates (`➕` created, `✅` done, `❌` cancelled) are stamped by the plugin, not by the agent. **A date the LLM doesn't write is a date the LLM can't get wrong** — and it's the only date in the vault with that guarantee.

**Why it passes the section 1 ruler:** the format is a line of Markdown with emojis. If the plugin dies tomorrow, `- [ ] review contract 📅 2026-08-14 ⏫` is still a readable line in a note — you lose the rendering and the query, never the data. The plugin is alive (release 8.3.0 on 2026-07-23) and maintained by a team, not by a single person.


#### "I already use Todoist — do I need this?"

Yes, and the question comes from a confusion worth dismantling carefully, because it comes back every time: **an external manager and Tasks do not compete. They are different scopes.**

| | External manager (Todoist, Things, TickTick) | Tasks in the vault |
|---|---|---|
| **What it holds** | **Execution and life** tasks | Pending items **anchored in the knowledge** |
| **Examples** | "Call the accountant", "buy the ticket", "gym at 7" | "Still need to confirm this figure with Ana", "this decision depends on Thursday's meeting", "this page stays incomplete until the source arrives" |
| **Where it must live** | In your pocket — notifications, phone, recurrence, sharing | **Next to the page that produced it** |
| **Does it survive alone in a list?** | Yes — that's what the list is for | **No.** Without the context it's a meaningless sentence |

**The practical criterion, in one line:** *if the pending item dies without the page's context, it belongs in the vault; if it survives alone in a list, it belongs in the external app.*

Notice what happens when that distinction is ignored, in both directions. Pushing a knowledge-anchored item into Todoist produces something unreadable three days later — *"confirm figure"*, and nobody remembers which figure, on which page, for what. In practice nobody does it; the item simply **never gets recorded anywhere**, and disappears. And pulling the execution list into the vault produces the opposite: a worse task manager than the one the person already has, with no notifications and no phone, abandoned in week two — taking with it the trust in the tasks that **did** belong to the vault.

> ⚠️ **The kit does not sync with external managers, and does not intend to.** That isn't a roadmap gap, it's a decision: syncing would require deciding which side wins on a conflict, and the right answer changes item by item. **Two tools with distinct scopes and no sync at all** is more stable than a sync that fails silently. Whoever wants both keeps both, each in its own scope.

**In the interview this becomes a concrete rule:** `tarefas_externas: true` (the person already has a manager) **narrows the scope of Tasks; it does not remove it.** The vault doesn't become a task manager — and it keeps recording the pending items anchored to the page.

> ⚠️ **The pitfall that keeps coming back:** non-breaking spaces (NBSP) and Variation Selectors **break emoji parsing**, and Tasks silently ignores the task. It matters especially here, because most tasks are generated by the LLM. Normal space (U+0020) and base emoji. See section 8.

#### The Tasks boundary: it covers the future, not the past

This document says above that Tasks is "what turns a journal into an instrument of continuity". That is true **on one side only**, and the boundary must be written down — otherwise Tasks gets adopted on the belief that it solves the whole temporal need, and it does not.

The limitation is structural, not a missing feature: **Tasks indexes task lines, not notes.** Anything that isn't a `- [ ]` line is invisible to it.

| Need | Does Tasks cover it? |
|---|---|
| "What's due this week" | ✅ **Fully.** It's its specialty (`due`, `scheduled`, `start`, `happens`, relative filters) |
| "What did I complete last month" | ✅ Via `done after/before` |
| "Open the daily for July 14" | ❌ It doesn't navigate to notes |
| **"What did I write last week"** | ❌ **No.** A record, a decision, meeting minutes, a summary, a loose idea — **none of that is a task** |
| "See the month" / which days have a daily | ❌ No |
| "Which days did I skip" (gaps) | ❌ No |
| "On this day, last year" | ❌ No |

**In one line: Tasks fully covers the prospective axis — *what's coming*. It covers almost nothing of the retrospective axis — *what happened*.** And this kit's journal exists mostly for the retrospective: it is the record of what was done, decided and observed.

The two axes are complementary and **do not substitute for each other**:

```
Tasks   →  dated pending items  →  the future  →  ```tasks block
Bases   →  dated notes          →  the past    →  .base file  (section 4b)
```

> 🔴 **And a security note that belongs here: `group by function` in Tasks is JavaScript.**
>
> Tasks has ready-made date grouping instructions — `group by due`, `scheduled`, `start`, `done`, `created`, `cancelled` and `happens`. **But it has no grouping by month, week or quarter.** For that the official documentation points you to `group by function`, which takes a **JavaScript expression** (e.g. formatting as `"YYYY-MM MMM"`).
>
> The surface is not the same as DataviewJS — it runs in the Tasks context, not with access to Obsidian's `app` object. But **it is code executing from the content of a note**, and this kit disables DataviewJS on principle (section 7). Consistency requires judging both by the same criterion.
>
> **Kit rule:** `group by function` is a **justified exception, never the default**. And for the most common case — **grouping the journal by month** — no exception is needed at all: the `.base` in **section 4b** does it with **zero lines of JavaScript**. Before writing a `group by function`, check whether the question is about *notes* rather than *tasks*. It almost always is.

### Excalidraw — the knowledge that doesn't fit in a list

Part of what a vault has to hold is **spatial and relational**, not sequential: how the areas connect, how the funnel flows, how the process chains together, where it jams. That isn't a list with sub-items — it's a shape. Describing a two-branch flow that rejoins in bullets costs three paragraphs and still comes out ambiguous; drawn, it costs thirty seconds and admits only one reading.

The point isn't "having a drawing tool". It's **where the drawing lives.** Without Excalidraw in the vault, the diagram is born in Miro, Figma, Draw.io or on a napkin, and comes back to the vault as a **dead image**: a PNG nobody can edit without reopening the other tool, that links to nothing, that never shows up in search, and that ages in silence — because the day the process changes, the PNG keeps showing the old process with all the authority of an official diagram.

An `.excalidraw.md` file inverts every one of those points:

| Property | Practical consequence |
|---|---|
| It's Markdown (since v1.2.0) | It has frontmatter, accepts tags and is indexed like any note |
| It lives inside the vault | Versioned in git along with everything else — you can see when the drawing changed |
| It accepts internal links | A box in the diagram points at `[[Onboarding Process]]`, and the backlink exists on both sides |
| It embeds into the note | `![[Sales Funnel.excalidraw]]` renders inside the page that explains the funnel |
| It's editable in place | Process changed? Open and edit. No export, no re-import, no "which was the right version?" |

That is what makes the drawing **part of the link graph** instead of an attachment. A diagram that links and is linked participates in the vault; a PNG just takes up space.

**And it doesn't collide with Canvas.** The two coexist because they serve different authors: **Canvas** (JSON Canvas, core) is the format the **LLM generates** — structured, predictable, machine-writable. **Excalidraw** is the format **you draw by hand** while thinking, and freehand is precisely what a machine doesn't produce well. Canvas for the agent to assemble the map; Excalidraw for you to sketch the idea before it has a shape.

**Why it passes the section 1 ruler:** the format is Markdown with the drawing embedded. If the plugin dies, the file still opens — you lose the editor, not the note. The plugin is alive (release 2.25.3 on 2026-07-09, push on 2026-07-26) and notoriously actively maintained.

> ⚠️ **Two caveats come along.** (1) **The destination folder has to exist first** — see the detailed pitfall in `obsidian/README.en.md`, Excalidraw section. (2) `.excalidraw.md` produces **large files with unreadable diffs** in git. Accept the noise, or mark the pattern as binary in `.gitattributes`. See section 8.

---

## 4. Bases — why it's the right format for an LLM vault

**Bases is a core plugin.** There is nothing to install. Introduced in Obsidian 1.9.0 and matured in 1.10.0, which brought the List view, the Map view and an API for third-party plugins to create new view types.

The official definition: *"Bases is a core plugin that lets you create database-like views of your notes."*

### The YAML schema

A `.base` file has five top-level sections:

| Section | Purpose |
|---|---|
| `filters` | Global conditions applied to every view |
| `formulas` | Reusable computed properties |
| `properties` | Display metadata (e.g. `displayName`) |
| `summaries` | Custom aggregation formulas |
| `views` | List of layouts over the same dataset |

Complete example, verbatim from the official documentation (<https://obsidian.md/help/bases/syntax>):

```yaml
filters:
  or:
    - file.hasTag("tag")
    - and:
        - file.hasTag("book")
        - file.hasLink("Textbook")
    - not:
        - file.hasTag("book")
formulas:
  formatted_price: 'if(price, price.toFixed(2) + " dollars")'
  ppu: "(price / age).toFixed(2)"
properties:
  status:
    displayName: Status
  formula.formatted_price:
    displayName: "Price"
  file.ext:
    displayName: Extension
summaries:
  customAverage: 'values.mean().round(3)'
views:
  - type: table
    name: "My table"
    limit: 10
    groupBy:
      property: note.age
      direction: DESC
    filters:
      and:
        - 'status != "done"'
    order:
      - file.name
      - formula.ppu
    summaries:
      formula.ppu: Average
```

### The four views

| Type | `type:` | Description |
|---|---|---|
| **Table** | `table` | Rows = files, columns = properties |
| **Cards** | `cards` | Gallery-style grid, with images |
| **List** | `list` | Bulleted or numbered list; supports multi-line and nested properties *(new in 1.10)* |
| **Map** | `map` | Pins on an interactive map — **requires the Maps plugin** *(new in 1.10)* |

❓ **Not verified:** details of the Maps plugin required by the Map view. I confirmed it is required; I did not research the plugin itself. And ❓ the maturity of the Bases API for third-party plugins — introduced in 1.10, not evaluated.

### The inline ` ```base ` block — the part that matters

A Base can be embedded from a file:

```markdown
![[File.base]]
![[File.base#ViewName]]
```

Or written **directly inside the note**, with no separate file, in a ` ```base ` code block:

````markdown
```base
filters:
  and:
    - file.hasTag("example")
views:
  - type: table
    name: Table
```
````

That detail is why Bases is this kit's canonical format. Three reasons, in order of weight:

**1. It's declarative — it doesn't execute code.** A `.base` describes *what to show*, never *how to compute*. Compared with a `dataviewjs` block, which runs arbitrary JavaScript when the note is opened, the difference in attack surface is categorical (section 7).

**2. It's parseable.** YAML has structure. An agent can read a `.base`, understand the filter, add a column and rewrite the file with confidence — because the grammar is closed and validatable. With a JavaScript block it can at best *guess*, because the intent lives in the code, not in the structure.

**3. The agent writes the panel where it matters.** With the inline block, the LLM doesn't need to manage a separate `.base` file, pick a name, decide on a folder and remember to link it. It writes the panel inside the page it's already editing. Fewer files, fewer orphans, less index to maintain.

### What you can use in filters and formulas

**File properties (`file.*`)**, available for any file:

| Property | Type | Note |
|---|---|---|
| `file.name` · `file.basename` | String | |
| `file.path` · `file.folder` · `file.ext` | String | |
| `file.size` | Number | bytes |
| `file.ctime` · `file.mtime` | Date | created / modified |
| `file.tags` | List | tags from the body **and** the frontmatter |
| `file.links` | List | internal links, including those in frontmatter |
| `file.embeds` | List | |
| `file.properties` | Object | all properties |
| `file.backlinks` | List | ⚠️ the official docs flag it as **performance-heavy** |

**Note properties:** `note.my_prop`, or the shorthand `my_prop`.
**Formulas:** `formula.formula_name`.
**The `this` object:** depends on context — in the main area it points to the `.base` file itself; embedded in a note, it points to the embedding note; in the sidebar, it points to the active file.

**Operators:** arithmetic (`+ - * / %` and parentheses), date arithmetic with durations (`"1M"`, `"2d"`, `"4h"`), comparison (`== != > < >= <=`), boolean (`! && ||`).

**Functions** (condensed reference — full list at <https://obsidian.md/help/bases/functions>):

- **Global:** `date()`, `duration()`, `now()`, `today()`, `if()`, `link()`, `file()`, `list()`, `number()`, `min()`, `max()`, `random()`, `image()`, `icon()`, `html()`, `escapeHTML()`
- **Any:** `.isTruthy()`, `.isType()`, `.isEmpty()`, `.toString()`
- **String:** `.contains()`, `.containsAll()`, `.containsAny()`, `.startsWith()`, `.endsWith()`, `.lower()`, `.title()`, `.trim()`, `.replace()`, `.split()`, `.slice()`, `.repeat()`, `.reverse()` · `length` field
- **Number:** `.abs()`, `.ceil()`, `.floor()`, `.round()`, `.toFixed()`
- **Date:** `.date()`, `.format()`, `.time()`, `.relative()` · fields `year`, `month`, `day`, `hour`, `minute`, `second`, `millisecond`
- **List:** `.contains()`, `.filter()`, `.map()`, `.reduce()`, `.flat()`, `.join()`, `.sort()`, `.unique()`, `.reverse()`, `.slice()` · `length` field
- **Object:** `.keys()`, `.values()`
- **File:** `.asLink()`, `.hasLink()`, `.hasProperty()`, `.hasTag()`, `.inFolder()`
- **Link:** `.asFile()`, `.linksTo()` · **Regexp:** `.matches()`

**Default summaries:** Average, Min, Max, Sum, Range, Median, Stddev (numbers); Earliest, Latest (dates); Checked, Unchecked (boolean); Empty, Filled, Unique (any type). Custom ones use the `values` keyword — e.g. `values.mean().round(3)`.

### The limitation that shapes the schema

Obsidian Properties has **7 types**: Text, List, Number, Checkbox, Date, Date & time, Tags. And three limitations declared **intentional and permanent**:

- ❌ **There are no nested properties.** Official quote: *"This is an intentional limitation as properties are meant for small, atomic bits of information that are both human and machine readable."*
- ❌ There is no bulk editing through the interface.
- ❌ Markdown is not rendered inside properties.

Two direct consequences for anyone designing an LLM vault's schema:

1. **Flatten everything.** No object inside an object. `company_name` and `company_id`, not `company: { name, id }`.
2. **A property's type is global across the vault, by name.** If `status` is defined as Text once, it's Text in every note forever. **Standardizing property names isn't a best practice — it's a functional requirement.**

And the pitfall that shows up most: **a wikilink inside a property needs quotes.** `field: [[Note]]` breaks the YAML. Write `field: "[[Note]]"`.

---

## 4b. Temporal navigation of the journal — solved by Bases

The journal is mandatory in this kit. That makes temporal navigation — *see the month, jump between days, find what I did last week* — a core function, not a comfort. It's what the Calendar widget did. This section is the replacement, and it is **core**.

### First: core Daily notes, with the caveats that were missing

Core creates and names the dailies, and offers three commands:

| Command | Covers |
|---|---|
| `Daily notes: Open today's daily note` | Go to today |
| `Daily notes: Open previous daily note` | Previous day |
| `Daily notes: Open next daily note` | Next day |

> ⚠️ **Correcting an inaccuracy this document was carrying.** Until 2026-07-26 this page claimed that *"the `Daily notes: Open previous/next` commands cover navigation"*, with no caveat. **They don't cover it entirely, and the difference shows up in use:**
>
> 1. **`Open previous/next` only appear when a daily note is focused in the editor.** They are not global navigation. To open yesterday's from any other note it takes **two commands**: `Open today's` → `Open previous`.
> 2. **There are reports that the commands disappear from the Command Palette** when the dailies' date format includes a **folder prefix** (`YYYY/YYYY-MM-DD`, `YYYY/MMMM/YYYY-MMM-DD`). The report is in the official forum's *Bug graveyard*, **with no recorded resolution status**.

> 🔒 **Kit rule derived from this: the dailies' date format is `YYYY-MM-DD`, flat, with no folder prefix.**
>
> **This is a functional requirement, not an aesthetic preference.** A flat format is what keeps the navigation commands present in the palette. Anyone who wants dailies split into per-year subfolders needs to know they're trading native navigation for folder organization — and that the visual grouping by year and month is already delivered for free by the `.base` below, without touching the format.
>
> The kit enforces this in `obsidian/daily-notes.json`, with the `format` key **declared explicitly** rather than left at the default. See `obsidian/README.en.md`. The matching convention lives in `docs/en/04-conventions.md`, section 2.

### The temporal navigation `.base`

Five views over the same dataset. Save it as `{{PAINEIS}}/Journal.base`, or embed it in a note with a ` ```base ` block. **Replace `{{DIARIO}}` with your journal folder's real name.**

```yaml
filters:
  and:
    - file.inFolder("{{DIARIO}}")
    - file.ext == "md"
    - type == "daily"

formulas:
  weekday: 'date(note.date).format("dddd")'
  month: 'date(note.date).format("YYYY-MM · MMMM")'
  when: 'date(note.date).relative()'
  days_ago: '(today() - date(note.date)).days'
  on_this_day: 'if(date(note.date).format("MM-DD") == now().format("MM-DD") && date(note.date).year != now().year, "yes", "no")'

properties:
  file.name:
    displayName: Day
  formula.weekday:
    displayName: Weekday
  formula.month:
    displayName: Month
  formula.when:
    displayName: When
  formula.days_ago:
    displayName: Days ago
  status:
    displayName: Status
  focos:
    displayName: Focus

views:
  # 1. The default view: the last 60 dailies, most recent first.
  - type: table
    name: Timeline
    sort:
      - property: file.name
        direction: DESC
    limit: 60
    order:
      - file.name
      - formula.weekday
      - formula.when
      - status
      - focos

  # 2. The direct replacement for the widget: the current month, day by day.
  - type: list
    name: Current month
    filters:
      and:
        - 'date(note.date).format("YYYY-MM") == now().format("YYYY-MM")'
    sort:
      - property: file.name
        direction: DESC
    order:
      - file.name
      - formula.weekday

  # 3. What the widget NEVER gave: the whole year, navigable, folded by month.
  - type: table
    name: By month
    groupBy:
      property: formula.month
      direction: DESC
    sort:
      - property: file.name
        direction: DESC
    order:
      - file.name
      - formula.weekday
      - status

  # 4. "What did I do last week" — the question that started the research.
  - type: list
    name: Last 14 days
    filters:
      and:
        - 'formula.days_ago <= 14'
    sort:
      - property: file.name
        direction: DESC
    order:
      - file.name
      - formula.weekday
      - formula.when

  # 5. Retrospective: same date, previous years.
  - type: cards
    name: On this day
    filters:
      and:
        - 'formula.on_this_day == "yes"'
    sort:
      - property: file.name
        direction: DESC
    cardSize: 280
    order:
      - file.name
      - formula.when
      - focos
```

### The decisions inside that YAML

**`note.date`, not `date(file.name)`.** The kit's `Daily.md` template already writes `date:` into the frontmatter. Using the property is more robust than parsing the file name: it survives renames and a suffix in the name (`2026-07-26 thursday`).

> ⚠️ **The `date` pitfall.** `date` is both a **property name** and a **Bases function**. `date(date)` works — there are public bases doing it — but it's ambiguous to read and maintain, and an LLM is what maintains this. **Always use `note.date`.** If your template doesn't write the `date` property, swap `note.date` for `file.name` in every formula: it works the same, with the caveats above.

**`"YYYY-MM · MMMM"` for the month grouping.** The numeric prefix isn't decorative: `groupBy` sorts the group's **text**. Without `YYYY-MM` in front, months would come out alphabetically (*April, August, December…*). With it, they come out chronologically **and** readable (`2026-07 · July`).

**Filtering on `type == "daily"`, not a name regex.** The kit's template already stamps `type: daily`. Filtering on the property is cheaper, more readable, and doesn't depend on a file-naming convention.

> ### ⚠️ Two syntaxes verified in real use, **not officially documented**
>
> You **will not find these in the Bases manual**, and you need to know that before depending on them:
>
> | Syntax | Status | How it was confirmed |
> |---|---|---|
> | **`sort:`** — row ordering, with `property` + `direction` | ❌ **Absent** from the official syntax docs, which document only `order` and `groupBy` | ✅ Confirmed in `.base` files from **two independent public repositories** (`lostghos1/book-of-knowledge-vault-structure`, `nicksp/dotfiles`) |
> | **`groupBy` over a formula** (`property: formula.x`) | ❌ Not explicit in the docs — the official examples only show a plain property | ✅ Confirmed in a public base (`breferrari/obsidian-mind`, grouping by `formula.quarter`) **and** in an accepted answer on the official forum |
>
> **Risk accepted:** I don't know which version introduced them, nor whether they're stable API or an implementation detail the UI happens to write. If a kit `.base` stops sorting after an Obsidian update, **this is the first place to look.**
>
> `cardSize`, `columnSize`, `image` and `imageAspectRatio` are in the same category: seen in real `.base` files, absent from the docs.

**Don't confuse `order` with `sort`.** It's the most common mistake: **`order` is the order of the displayed columns**; **`sort` is the ordering of the rows**. Both coexist in the same view, as in the YAML above.

### What you gain and what you lose — no sugar-coating

| | Calendar widget | Temporal `.base` |
|---|---|---|
| See the current month | ✅ grid | ✅ list (view 2) |
| See **the whole year**, navigable | ❌ one month at a time | ✅ folded by month (view 3) |
| "What did I do last week" | ❌ only by opening day by day | ✅ view 4, directly |
| See **content** without opening the note | ❌ only the day number | ✅ columns: focus, status, weekday |
| Filter (only those with pending items, only one status) | ❌ | ✅ that's what Bases does |
| "On this day" retrospective | ❌ | ✅ view 5 |
| **Can an LLM maintain it?** | ❌ binary config in `data.json` | ✅ **declarative, versioned YAML** |
| Survives the plugin dying | ❌ | ✅ it's core |

**And what you lose — said plainly, because it's a real loss:**

| Loss | Honest weight |
|---|---|
| **The 7×5 month grid.** Scanning "which days in the first week are empty" is genuinely faster on a grid than in a list. | 🟡 **Real. It's the one point where the widget truly wins.** It's a perceptual loss, not a functional one — but it is a loss. |
| **Seeing the gaps.** The `.base` lists what exists; **a day with no daily simply doesn't appear**. The calendar showed the empty cell, and "empty" was the information. | 🟡 **Real.** Workable by comparing the "last 14 days" view against the expected count, but that's a manual check — not the same thing. |
| Creating a note by clicking a future day | 🟢 Low — and in a kit where the LLM controls file creation, that's more feature than defect. |
| Density heatmap | 🟢 Low. |

### The named escape hatch: Notebook Navigator

**If the month grid and the gaps turn out to matter in daily use, there is one answer — and only one.**

**`notebook-navigator`** · Johan Sanneblad · GPL-3.0 · minAppVersion **1.11.0** · 783,909 downloads
<https://github.com/johansan/notebook-navigator>

**When to adopt it:** when temporal navigation becomes a recurring complaint in practice — not preemptively. It's the only candidate combining a complete feature set, serious maintenance and a clear license.

**Maintenance** (the best of every candidate evaluated, by a wide margin): release 3.2.4 on 2026-07-20, push on 2026-07-26, **100+ commits in 90 days**, and the most telling number — **124 issues closed in the last 60 days against 11 open**. That isn't "alive": it's a project with a process.

**What it solves** (verified in the README):

| Need | What it gives |
|---|---|
| See the month / the grid | *"Calendar — Daily notes calendar with day selection, feature image previews, and vertical split support"* |
| Jump between days | `Notebook Navigator: Open daily note` — *"Opens today's daily note... Creates the note if it doesn't exist"* |
| Periodic notes | Equivalent commands for **weekly, monthly, quarterly and yearly** |
| "What did I do last week" | *"Group notes by Today, Yesterday, Previous 7 days, Previous 30 days, months, and years when sorted by date"* |
| Temporal search | `@today`, `@yesterday`, `@last7d`, `@last30d`, `@thisweek`, `@thismonth`, `@2026`, `@2026-02`, `@2026-Q2` |
| Toggle the calendar | `Notebook Navigator: Toggle calendar` |

> ⚠️ **The warning that comes with it: it replaces the file explorer.** The `manifest.json` states the scope in its own words — *"**Replace the default file explorer** with a clean two-pane interface..."*. It isn't a calendar widget you slot in; the calendar is a feature **inside** a sidebar replacement. To gain temporal navigation you trade Obsidian's primary navigation for a community plugin with **bus factor 1**.

> ❓ **Unresolved point, and it's decisive.** **The manifest says "replace"; the README suggests coexistence** with the native explorer (*"provides folders, tags, properties and shortcuts in one view"*, without claiming replacement). **I could not close this contradiction** — I did not install the plugin. Open questions: (1) does the calendar work **without** adopting its explorer? (2) does it **coexist** with the native explorer or actually replace it?
>
> **Resolve this before adopting.** If it does replace the explorer, the cost is far greater than "installing a calendar plugin" — and the decision changes.

**Why it doesn't enter the stack now:** it fails the section 1 test on **proportionality**, not on maintenance. It's a structurally large dependency for a function core covers acceptably and that the roadmap has declared it will absorb.

---

## 5. Local REST API with MCP — the agent from inside, not from underneath

**ID:** `obsidian-local-rest-api` · <https://github.com/coddingtonbear/obsidian-local-rest-api>
Official description: *"A secure REST API and **Model Context Protocol (MCP) server** for your vault."*

### The problem it solves

Without it, an agent edits the vault **through the filesystem** — opens the `.md`, writes bytes, closes. It works, and that's how most integrations start. But the agent is operating *underneath* Obsidian, and that has three costs that grow with vault size:

**1. The index desynchronizes.** Obsidian keeps an in-memory index of links, tags, properties and backlinks. When a file changes from the outside, the app may not reindex immediately. The result is a vault where the panel says one thing and the file says another — and nobody knows which is right until the app restarts.

**2. The agent loses Obsidian's commands.** Resolving a relative link, applying a template, updating a property while respecting the global type, renaming a note and updating every reference — all of that is logic living inside Obsidian. Writing through the filesystem, the agent would have to reimplement each one. Reimplementing "rename while updating every backlink" is exactly the kind of thing that works in 95% of cases and corrupts the vault in the other 5%.

**3. There's no way to query the real state.** The agent doesn't know which file is open, which links are broken right now, what the index resolved.

With MCP, the agent operates **inside** Obsidian: the app is open, the index is warm, and operations go through the same logic they would if a human had clicked.

### Cost, benefit and the security caveat

High benefit, low installation cost. But: **it is a local API with a token.**

- **Don't expose the port outside the machine.** No port forwarding, no binding to `0.0.0.0` "just to test".
- **The token is a credential.** It doesn't go to git, it doesn't go into a versioned `data.json`, it doesn't go into a prompt. That's why this plugin's `data.json` ships **empty** in the kit — see `obsidian/README.en.md`.

### The alternative that exists

There is an external MCP server, [`MarkusPfundstein/mcp-obsidian`](https://github.com/MarkusPfundstein/mcp-obsidian) (4,136 stars), that **talks to this very plugin**. They're not competitors — they complement each other.

❓ **Not verified:** which of the two routes (MCP built into the plugin vs. external server) is more stable today. Both are alive. **I tested neither.** Test before standardizing.

---

## 5b. Claudian — the same agent, with a window

**ID:** `realclaudian` · author **Yishen Tu** · MIT · **desktop only** (`isDesktopOnly: true`) · <https://github.com/YishenTu/claudian>
**Verdict:** 🔵 **RECOMMENDED with conditions. Outside the minimal stack.**

### 🚨 Before installing: check the `id`

> **The correct `id` is `realclaudian`. Searching the gallery for "Claudian" brings up the wrong plugin.**

There are **four** similar entries in the official community registry. Only one is this one:

| `id` | Display name | Author | The right one? |
|---|---|---|---|
| **`realclaudian`** | **Claudian** | **Yishen Tu** | ✅ **this one** |
| `claudian` | ClaudianIA | — | ❌ different plugin |
| `claudian-api` | AI Study Buddy | virbird | ❌ different project |
| `claudian-plus` | Claudian Plus | wuyifan-code | ❌ third-party fork |

The "obvious" `id` (`claudian`) is **not** the right plugin's — that's exactly why the author had to use `realclaudian`. Check the `id` **and** the author before enabling. Installing a fork by mistake into a vault with sensitive data is the worst outcome on this page.

### The mechanism, in one sentence

Claudian opens the **CLI you already have installed** (`claude`, `codex`, and others) as a **subprocess**, with the **vault folder as the working directory**, and draws an interface for it inside Obsidian: sidebar chat, *inline edit* with a word-by-word diff before applying, *plan mode*, `@mention` of notes, slash commands and conversation tabs.

**It is not an embedded chat.** There is no author backend, no API key going to a third party, no intermediary service. It's the same Claude Code you would run in a terminal opened at the vault folder — with a window. Without the CLI installed and authenticated on the machine, the plugin does nothing at all.

### With the Local REST API: opposites that fit together

They are not competitors. **The direction of flow is inverted**, and that's what makes them complementary:

| | `obsidian-local-rest-api` (+ MCP) | `realclaudian` |
|---|---|---|
| **Where the agent lives** | **Outside** — in the terminal | **Inside** — a panel in Obsidian |
| **Direction** | External agent → **calls** Obsidian | Obsidian → **opens** the agent as a subprocess |
| **Role** | **Server** (exposes the vault) | **Client/UI** (gives the agent a surface) |
| **Main gain** | Operations go through **Obsidian's own logic** — warm index, rename that updates links | **Ergonomics** — chat, diff, plan mode, no alt-tab |
| **Human interface** | None | Sidebar, `@mention`, `/` commands, tabs |
| **Mobile** | Used from desktop | ❌ desktop only |

Because Claudian **consumes MCP servers** (stdio, SSE, HTTP), the complete configuration chains the two instead of choosing:

```
Claudian (the UI inside Obsidian)
   └─ opens the Claude Code CLI
        └─ connects to the Local REST API's MCP
             └─ operates the vault from inside Obsidian
```

You get Claudian's ergonomics **without losing** the Local REST API's reason to exist. That's why the Local REST API stays ESSENTIAL and Claudian goes **on top**, never instead.

### Why RECOMMENDED and not ESSENTIAL

**It delivers no new capability.** Everything it does, Claude Code in the terminal already did. The gain is friction: inline edit with diff, plan mode and per-tab history without leaving the app. Ergonomics is real, and ergonomics isn't essential.

**And it isn't AVOID**, because it would have to fail the section 1 ruler — and it fails nothing: exemplary maintenance (57 releases between 2026-02-03 and 2026-07-24, pushed on the day of the research), 1,538,564 downloads (**2.5× the Local REST API**, in 8 months of life), MIT with public, auditable code, no author backend, and a permission model that ships in the mode that asks first.

⚠️ **Bus factor 1.** **707 of ~720 commits come from a single person.** If the author stops, the project stops. The declared sponsorship (Ke Holdings / MOMA team) mitigates part of it, and the MIT license allows forks — `claudian-plus` already proves forks happen. That's not a reason to discard it; it's a reason not to build process on top of it.

⚠️ And the official registry stamps: *"This plugin has not been manually reviewed by Obsidian staff."* That's the gallery's standard stamp, not an accusation — but in a vault with sensitive data it's worth spelling out: **nobody at Obsidian audited this code.**

### What leaves the machine

It goes to the **provider of the agent you chose**, and nowhere else. From the README, *Privacy & Data Use*:

> *"**Sent to API**: Your input, attached files, images, and tool call outputs."*

Plainly: since the agent's tools are "read file", "search the vault" and "run bash", **any note the agent decides to open goes to the provider's API.** There is no offline mode: the first-class providers (Claude, Codex, Grok) are all cloud services.

And there's a detail almost everyone misses: **transcripts live OUTSIDE the vault**, in `~/.claude/projects/` (and equivalents for the other CLIs). Obsidian Git **does not reach that directory** — it versions the vault, and that isn't the vault. A vault backup **does not include** those transcripts, which contain excerpts of your notes.

> **The point that cuts both ways:** Claudian **creates no new exposure**. The surface is identical to running Claude Code in a terminal inside the vault. If you **already** do that, the plugin does not increase leak risk — it's ergonomics over a risk already taken. If you **don't**, installing it is the decision to hand the whole vault to an external API. That decision gets made with open eyes, not out of interface convenience.

### The conditions — requirements, not suggestions

> None of the four is optional. A vault that doesn't meet all four shouldn't have Claudian enabled.

1. **Obsidian Git installed, working and auto-committing BEFORE Claudian.** An agent that edits files needs an undo. Without history, a bulk edit is irreversible — and "bulk" is precisely what it does well.
2. **Never enable a permission-bypass mode.** The `bypassPermissions`, `dontAsk` and `auto` modes exist and are configurable in the UI. With them on, the agent writes, overwrites and runs bash in your vault **without asking anything**. Keep `default` (asks) or `plan`. The factory default is already the safe one — the rule is **do not loosen it**.
3. **Verify `id = realclaudian` and author `Yishen Tu`** at install time.
4. **`~/.claude/projects/` goes into your backup and retention policy.** The transcripts live outside the vault, contain excerpts of the notes, and no tool in this kit protects them. If the vault is sensitive, so is that directory.

And a fifth one, about scope: **it does not enter the minimal stack.** The minimal stack is what you install without thinking; this one requires thinking.

### Environment inheritance — the vector nobody remembers

From the README: *"Provider subprocesses inherit the Obsidian process environment plus any variables you configure in Claudian."*

Every environment variable of the Obsidian process reaches the CLI. If you have API keys, automation tokens or credentials in the user environment, they are **within reach of the subprocess**. It is required for the plugin to work (PATH, proxy, certificates), and it is a real vector. Worth knowing what's in your environment before turning it on.

### It is not in the kit's `community-plugins.json`

Because it is recommended and not essential, **`realclaudian` stays out of the default installation** — `obsidian/community-plugins.json` does not list it. To adopt it:

1. Install it from the gallery, checking `id`/author, and **flip the toggle** — the toggle is what writes the id into your vault's `community-plugins.json`.
2. Or, with **Obsidian closed**, add `"realclaudian"` to the list in your vault's `.obsidian/community-plugins.json` and reopen.

There is no canonical `data.json` for it in this kit: its settings are machine-specific (CLI path, provider, permissions) and **should not be versioned or copied between vaults**.

---

## 6. Linter — the prettier of frontmatter

**ID:** `obsidian-linter` · <https://github.com/platers/obsidian-linter> · docs: <https://platers.github.io/obsidian-linter/>

Automatically normalizes Markdown and — what matters here — **the frontmatter**. There are six rule categories: **14 YAML rules** (including `yaml-key-sort`, `yaml-timestamp`, `dedupe-yaml-array-values`), plus headings (5), footnotes (3), content (16), spacing (17) and paste (8). It runs on demand, on save, or across the whole vault.

### Why this stops being cosmetic in an LLM vault

A human writing thirty notes a month produces reasonably consistent frontmatter, because they copy from the previous note. **An LLM writing three hundred notes produces thirty variations of the same schema** — key order changes between sessions, sometimes a tag comes as a one-item list, sometimes as a string, the date sometimes has quotes and sometimes doesn't. Each variation is individually valid YAML. That's precisely why the problem goes unnoticed.

The damage shows up in three places:

**Git diffs.** If key order varies, every rewrite of a note becomes a giant diff in which everything changed and nothing changed. The vault's history — which is the safety net against the LLM (section 9) — loses its readability. You stop being able to look at a commit and see what the agent did.

**Bases parsing.** A property that is sometimes a string and sometimes a one-item list filters differently. The panel ends up "almost right", which is worse than wrong, because it doesn't trigger suspicion.

**The LLM itself.** It reads the vault to orient itself. Divergent frontmatter teaches it the wrong format, and the divergence propagates.

The Linter **enforces a deterministic canonical format**. After it, a property always appears in the same place, in the same format, in every file.

### ⚠️ Serious caveat — it edits your files in bulk

The documentation itself warns: *"enabling certain rules together could cause undesired results"* — the official example is combining *Paragraph blank lines* with *Two Spaces Between Lines with Content*.

**Mandatory protocol on first run:**

1. **Commit the whole vault first.** No exceptions.
2. Enable **only the YAML rules** first. Those are the ones that solve the real problem.
3. Run it over **one folder**, not the vault. Check the diff.
4. Only then run it across the whole vault and enable other categories, **one at a time**.

Don't switch on "all rules" and let it rip. That's the fastest way to produce a two-thousand-file commit that nobody will be able to review.

---

## 7. Security — DataviewJS stays off, always

This is a kit rule, not a suggestion.

### Before the rule: the criterion behind it

There is an apparent contradiction in this document, and it deserves to be faced rather than hidden: **section 5b recommends a plugin that exposes a bash tool to an LLM, and this section bans a block of JavaScript.** In raw magnitude, Claudian has the greater reach — bash with the vault as working directory and the Obsidian process environment inherited is more powerful than JS in a rendering context.

Recommending one and banning the other without explaining would leave the kit incoherent. So: **this kit's criterion is not "does it execute code". It is "who decided to execute".**

| | DataviewJS | Claudian |
|---|---|---|
| **Who triggers it** | The **content**. Opening the note is enough. | The **user**. Opens the panel, writes the request. |
| **Nature** | **Implicit, unrequested** execution | **Explicit execution, on command** |
| **Does the user know?** | No. Didn't ask, didn't see, didn't confirm. | Yes. It's their request. |
| **Confirmation** | None | The factory default **asks** before acting |
| **Where the code came from** | **Bundled with the content** — possibly from outside | The operator's declared intent |
| **Magnitude** | Lower | **Higher** |
| **Kit's stance** | 🔴 **Off, always** | 🔵 Recommended **with conditions** (section 5b) |

DataviewJS's problem isn't being powerful — it's being **invisible and involuntary**. A poisoned external source, a template copied from a forum, a page the LLM itself generated by reproducing a block it read in a source: any of them becomes execution the moment someone opens the file. Nobody consented to anything. That's why it stays off — not out of a generic aversion to code.

Claudian is the exact opposite on that axis: greater reach, **explicit and visible consent**. The risk is large, and it belongs to the operator, who knows it exists and knows how to revert it (which is why the Obsidian Git condition comes first, in section 5b). **Chosen risk and inherited risk are not the same category** — and it's that distinction, not the size of the risk, that decides the verdict.

### The mechanism

Dataview's official documentation describes DataviewJS as *"executing **arbitrary JavaScript** with access to the dataview indices and query engine."* In practice, a ` ```dataviewjs ` block in a note **runs JavaScript with access to Obsidian's `app` object** — that is, access to the entire vault and to the filesystem.

**And it runs by itself when the note is opened.** No sandbox, no confirmation, no prompt.

> *The risk assessment below is this kit's analysis, not an official quote. What is official is the description of the mechanism above.*

| Risk | Why |
|---|---|
| **Arbitrary code execution** | A `dataviewjs` block executes on render. A note clipped from the web, a template downloaded from a forum or an LLM-generated file containing such a block runs code on your machine just because you opened the note. |
| **Attack surface via content** | It's the only mechanism in Obsidian where **reading a Markdown file executes code**. In a Memex vault, where external sources come in by design, that's an open door. |
| **Fragility** | JS breaks silently on Obsidian or Dataview API changes — and Dataview has been stagnant since April 2025. |
| **Machine-unreadable** | The agent maintaining the vault can't understand the intent of a JS block as well as it can declarative YAML. |

### Why this is worse in a Memex vault

The Memex pattern has a raw sources folder (`{{FONTES_RAW}}`) that exists **precisely to receive third-party content**: articles clipped from the web, transcripts, PDFs, documents someone sent over. That's the folder's purpose.

Add an agent that reads those sources and **writes new pages** from them. The attack path is not theoretical: a poisoned source contains a `dataviewjs` block; the agent, while synthesizing, reproduces the block in the curated page; the page is opened; the code runs. Nobody had to click anything.

You don't need to posit a sophisticated attacker. A template copied from a forum is enough, or an LLM that hallucinated a JS block thinking it was being helpful.

### The kit's rule

**`enableDataviewJs: false` and `enableInlineDataviewJs: false`. Always. No exceptions.**

The config files in `obsidian/plugins/dataview/data.json` already ship that way.

**And if a panel needs DataviewJS?** The right trade is to **migrate that view to a Base** — or, failing that, to declarative DQL. **Never re-enable the flag globally to solve one case.** One case becomes precedent, precedent becomes standard, and the whole vault is executable again.

### Full execution-risk scale

| Mechanism | Risk | Kit's stance |
|---|---|---|
| **Claudian in bypass mode** (`bypassPermissions` · `dontAsk` · `auto`) | 🔴🔴 **The highest on the scale.** A bash tool exposed to an LLM, the vault as working directory, the Obsidian process environment inherited — **and without the confirmation that justified the risk** | **Forbidden by the kit** (section 5b, condition 2) |
| **Claudian in `default` or `plan` mode** | 🔴 A bash tool exposed to an LLM, same reach — but **triggered by the operator and confirmed at each action** | **Allowed with the 4 conditions** in section 5b |
| ` ```dataviewjs ` | 🔴 Arbitrary JS executed **on opening the note**, unrequested and unconfirmed | **Off** |
| Templater `tp.system` (shell commands) | 🔴 System commands — Templater's own docs warn: *"It can be dangerous to execute arbitrary system commands from untrusted sources."* | **Off** (`enable_system_commands: false`) |
| Templater user scripts (`tp.user.*`) | 🟠 Arbitrary JS, but triggered by you | **Off** (`user_scripts_folder: ""`) |
| QuickAdd Macro with a script | 🟠 Same | Don't use in unattended automation |
| Templater *trigger on new file creation* | 🟠 The docs warn: *"This can be dangerous if you create new files with unknown / unsafe content on creation."* | **On** — it's the heart of folder templates. Mitigated by `tp.system` and user scripts being off. |
| Bases (`.base` YAML) | 🟢 **Declarative — does not execute code** | **The vault's default format** |

> **The principle behind this:** a template is executable code. **An LLM writing templates is an LLM writing code that runs on your machine.** Templater stays on because the gain from folder templates is too large to give up — but with both arbitrary-execution doors closed.

### The silent behavior that will confuse you

With the flag off, a ` ```dataviewjs ` block **does not raise an error**. It simply doesn't render — it shows up as an ordinary code block. If a panel "doesn't work", **check this before you start debugging the query.**

❓ **Not verified:** the exact name of the option in the interface (something like *"Enable JavaScript Queries"*) and whether it ships enabled by default. I couldn't find it in the official documentation. **Check under Settings → Dataview before assuming anything** — including before assuming it's off.

---

## 8. Known collisions between plugins in the stack

Three pitfalls that show up in every assembly of this stack. The first two produce **duplicated content**, which is the symptom most easily misdiagnosed.

### Templater × core Templates in the journal — decide who's in charge

If `daily-notes.json` defines a `template` **and** Templater has a folder template pointing at the journal folder with `trigger_on_file_creation: true`, both fire. The result is a duplicated template or double frontmatter.

**Pick one. Never both:**

- **(a) Templater is in charge** — remove the `"template"` key from `daily-notes.json`, leaving only `{"folder": "{{DIARIO}}"}`. Templater applies on creation, with access to `tp.date`, `tp.file` and the rest. **This is the kit's default** — the files in `obsidian/` already ship this way.
- **(b) Core is in charge** — remove the journal folder template from Templater. You lose `tp.*` in the journal, which is exactly where it's most useful.

### QuickAdd × Templater in the same folder

If a QuickAdd choice writes into a folder that **also** has a Templater folder template, and both point to the same template file, Templater may reprocess the file QuickAdd just created. Duplicated template again.

**If duplication appears:** remove the folder template for that specific folder and let QuickAdd handle creation alone — one mechanism per folder, always.

> ⚠️ **Correction (verified against QuickAdd 2.19.x source):** an earlier version of this
> document told you to turn on a *"Templater compatibility mode"* in QuickAdd's settings.
> **That option does not exist.** What does exist, and only on *Capture*-type choices, is
> *"Run Templater on the whole file afterwards"*, which the documentation itself marks as an
> advanced, legacy option — and which solves a different problem. The instruction was removed
> rather than rewritten, because the correct fix is structural: **decide which mechanism owns
> each folder.**

### Obsidian Sync × Obsidian Git — one vault, one authority

**Golden rule: one vault, one sync authority.**

| Combination | Risk |
|---|---|
| Obsidian Sync **+** Obsidian Git in the same vault | 🔴 High — two authorities writing the same files |
| Obsidian Git **+** vault inside OneDrive/Dropbox/iCloud | 🔴 High — the cloud service syncs `.git/` mid-operation and corrupts the repository |
| Obsidian Git alone, desktop | 🟢 OK |
| Obsidian Git on mobile | 🟠 **Discouraged by the author himself** |

Obsidian Git's documentation is explicit: *"Git/GitHub is not a syncing service"*. And the README, on mobile: *"The Git implementation on mobile is very unstable! I would not recommend using this plugin on mobile."* On mobile it uses `isomorphic-git` — no SSH authentication, no rebase merges, no submodules, and a risk of out-of-memory crashes on large repositories. On Linux, avoid Flatpak or Snap installations.

❓ **Not verified:** Obsidian Git's official conflict-resolution strategy. The *"Common Issues"* page is listed in the documentation index, but the direct URL returned 404 — **I did not read the content.**

### Other native pitfalls worth a line

| Pitfall | Detail | Mitigation |
|---|---|---|
| Unquoted wikilink in a property | `field: [[Note]]` breaks the YAML | Always `field: "[[Note]]"` |
| Property type is global | `status` is Text across the whole vault, forever | Standardize names in the schema |
| No nested properties | Intentional and permanent limitation | Flatten: `company_name`, `company_id` |
| Core Templates in frontmatter | The Properties panel rewrites unquoted `{{date}}` | **Edit templates in Source mode** (official tip) |
| Numeric-only tag | `#2026` is invalid — it needs at least one non-numeric character | `#year2026` |
| NBSP breaks Tasks | Non-breaking spaces and Variation Selectors prevent emoji parsing | Use a normal space (U+0020) and base emoji — **relevant when the LLM generates the tasks** |
| `file.backlinks` in Bases | Flagged as heavy in the official docs | Avoid in bases over a large vault |
| `.excalidraw.md` in git | Large files, unreadable diffs | Accept it, or mark it as binary in `.gitattributes` |

---

## 9. Minimal stack × full stack

### Decision table

| # | Component | Type | Minimal | Full | Rationale |
|---|---|---|:---:|:---:|---|
| 1 | **Bases** | Core | ✅ | ✅ | The entire panel and query layer. Replaces Dataview. |
| 2 | **Daily notes** | Core | ✅ | ✅ | Journal. Zero dependencies. |
| 3 | **Canvas** | Core | ✅ | ✅ | Open format (JSON Canvas) — the LLM **generates** canvases. |
| 4 | **Templates** | Core | ✅ | — | Only if you don't use Templater. Replaced in the full stack. |
| 5 | **Backlinks · Outgoing links · Graph · Tag pane · Outline · Search · Properties · File recovery** | Core | ✅ | ✅ | Already enabled. Essential to the Memex. |
| 6 | **Obsidian Git** | Community | ✅ | ✅ | Versioning and history. **Desktop only.** |
| 7 | **Templater** | Community | — | ✅ | Folder Templates = automatic schema per folder. **The single biggest gain in the stack.** |
| 8 | **Linter** | Community | — | ✅ | Canonical frontmatter. Readable diffs. |
| 9 | **Local REST API with MCP** | Community | — | ✅ | The agent operates inside Obsidian, not underneath it. |
| 10 | **Web Clipper** | Extension | — | ✅ | Feeds the raw sources with metadata already filled in. |
| 11 | **QuickAdd** | Community | — | ✅ | *Capture* = fast human entry point. |
| 12 | **Find orphaned files** | Community | — | ✅ | Lint input: finds orphaned pages and broken links. |
| 13 | **Tasks** | Community | — | ✅ | **Without a queryable syntax, a pending item becomes loose text.** It's what gives the vault its "what comes next". Section 3.5. |
| 14 | **Advanced URI** | Community | — | ✅ | Bridge to external automation. |
| 15 | **Excalidraw** | Community | — | ✅ | **Spatial knowledge inside the vault**, versioned and linkable, instead of a dead image exported from another tool. Section 3.5. |
| 16 | **Claudian** (`realclaudian`) | Community | — | 🔵 | The agent's ergonomics. **Only after Obsidian Git, and never in bypass mode.** Check the `id`. Section 5b. |
| 17 | **Omnisearch** | Community | — | 🟡 | Typo-tolerant search. Comfort, not necessity. |
| 18 | **Tag Wrangler** | Community | — | 🟡 | Taxonomy hygiene. ⚠️ stalled since 2025-05. |
| 19 | **Dataview** | Community | — | 🟡 | Targeted escape hatch. **JS off.** Stagnant since 2025-04. |
| 20 | **Style Settings** | Community | — | 🟡 | Only if the theme requires it. |
| 21 | **Kanban** | Community | — | 🔴 | MD format is safe, but it's looking for a maintainer. A `cards` Base covers it. |
| 22 | **Calendar** | Community | — | 🔴 | **Abandoned since 2024-06.** Don't include. |
| 23 | **Periodic Notes · Datacore · Metadata Menu · Janitor** | Community | — | 🔴 | Abandoned · WIP · duplicated schema · destructive. |
| 24 | **Copilot · Smart Connections · Homepage · Various Complements** | Community | — | 🟡 | Comfort. None is structural. **Not to be confused with Claudian** — see item 16. |

### 🪶 Minimal stack — core + 1 community plugin

> **Bases · Daily notes · Canvas · Templates · Properties · Backlinks · Graph · Tags · Search · File recovery — and Obsidian Git.**

Everything is core, except Git. It survives any Obsidian update. Zero risk of an abandoned plugin.

**And it's surprisingly complete in 2026**, precisely because Bases closed the gap Dataview used to fill. A functional Memex vault built on just this is viable — it isn't a "toy" stack.

**What's missing:** automatic per-folder template application, frontmatter normalization, fast capture, orphan detection, and agent operation via MCP.

### 🎛️ Full stack — minimal + 9 community plugins + 1 extension

> **+ Templater · Linter · Local REST API (MCP) · QuickAdd · Find orphaned files · Tasks · Excalidraw · Advanced URI · Omnisearch · Tag Wrangler — and the Web Clipper (browser extension).**

The vault becomes a maintained system: every note is born with a schema (Templater), is normalized (Linter), has an entry point (QuickAdd + Web Clipper), is auditable (Find orphaned files) and is agent-operable (MCP). And it covers the two dimensions running text doesn't: **what is pending** (Tasks) and **how things connect** (Excalidraw).

**Outside that count, as an optional add-on:** **Claudian** (🔵 recommended with conditions, section 5b). It doesn't enter the minimal stack nor the number above because it isn't a piece of the vault — it's the interface of the agent that already operates the vault.

**Accepted cost:** 10 external dependencies. All verified alive as of July 2026, **except Tag Wrangler** — stalled for 14 months, but small in scope and with no proprietary format, so the risk is low: if it breaks, you don't lose data.

### Adoption order

**Start with the minimal stack.** Install it, use it for a few weeks, and only then add — **one at a time**, in this order:

| Order | Add | When |
|---|---|---|
| 1 | **Templater** (folder templates) | As soon as there are more than two typed folders. Biggest single gain in the stack. |
| 2 | **Linter** (YAML rules only) | As soon as the LLM starts writing in volume. Before that there's no divergence to fix. |
| 3 | **Local REST API + MCP** | When you want the agent operating inside Obsidian instead of through the filesystem. |
| 4 | **Claudian** *(optional)* | When alt-tabbing to the terminal starts to annoy. **After** the Local REST API, and only with the 4 conditions in section 5b met. |
| 5 | **QuickAdd + Web Clipper** | When the bottleneck becomes content **intake**, not organizing it. |
| 6 | **Tasks** | As soon as the first pending item shows up in a note — usually week one. **Don't wait for "proven demand":** this pain is invisible by nature, because a lost pending item doesn't complain. |
| 7 | **Excalidraw** | The first time you have to explain a connection between things and the list can't carry it. **Create the destination folder before enabling it** — see `obsidian/README.en.md`. |
| 8 | **Find orphaned files** | When the vault passes ~150 notes — below that you spot orphans by eye. |
| 9 | **Advanced URI · Omnisearch · Tag Wrangler** | Only on proven demand. Each solves a specific pain; without the pain, it's a free dependency. |

**Don't install:** Calendar, Periodic Notes, Datacore, Metadata Menu, Janitor.
**Install with a declared caveat:** Dataview (with JS off, as an escape hatch), Kanban (knowing it's looking for a maintainer) and **Claudian** (checking the `id`, with Git first and no bypass mode — section 5b).

### Two hygiene rules worth more than plugin choice

1. **Don't update plugins in bulk.** One at a time, with the vault committed. The question "what broke?" is answerable with one updated plugin and impossible with eight.
2. **Prefer formats that outlive the plugin.** Kanban (Markdown) and Excalidraw (`.excalidraw.md`) are safe in that sense: if the plugin dies, the file stays readable. Binary or proprietary formats are not.

---

## 10. Appendix — what was NOT verified

An honest, explicit list, reproduced from the research dossier. **Treat nothing below as confirmed.**

| # | Item | Status |
|---|---|---|
| 1 | Whether there was a stable Obsidian release between **April and July 2026** | The official file says `1.12.7` (2026-03-23). There may be a release outside GitHub. |
| 2 | Exact name and default of Dataview's **"Enable JavaScript Queries"** option | Not found in the official documentation. Check under Settings → Dataview. |
| 3 | Obsidian Git's **"Common Issues"** page | Listed in the index, but the direct URL returned 404. I did not read the content. |
| 4 | Obsidian Git's official **conflict-resolution** strategy | Not documented in the accessible pages. |
| 5 | Recommended `.gitignore` list for vaults | **Community consensus, not official documentation.** |
| 6 | Exact signatures of `tp.frontmatter`, `tp.system`, `tp.web`, `tp.hooks`, `tp.config`, `tp.app`, `tp.obsidian` | I confirmed the modules exist; I read only `tp.date` and `tp.file` in detail. |
| 7 | The Tasks plugin's **alternative Task Format (Dataview style)** | The section exists in the docs; I did not read the page. |
| 8 | **Omnisearch on mobile** — support and performance | Not mentioned in the README. |
| 9 | Which MCP route is more stable: the **Local REST API plugin** vs. the external **`mcp-obsidian`** | Both exist and are alive. **I tested neither.** |
| 10 | Privacy policy and data transmission of **Copilot** and **Smart Connections** | Not verified. Relevant for data-protection compliance in vaults with sensitive data. |
| 11 | Real indexing cost (RAM and time) of **Omnisearch** and **Smart Connections** | No benchmarks in the documentation. |
| 12 | Whether **Calendar** still works on Obsidian 1.12/1.13 | Not tested. Probably yes, but no guarantee. |
| 13 | Details of the **Maps plugin** required by the Bases Map view | I confirmed it's required; I did not research the plugin itself. |
| 14 | Stability of the **Bases API** for third-party plugins | Introduced in 1.10; maturity not evaluated. |
| 15 | "Latest" versions in `community-plugin-stats.json` | The file lists versions **with no guaranteed ordering** — the dates used here came from the GitHub API, not from that field. |
| 16 | Whether **Claudian** writes to the vault through the **raw filesystem** or through the **Obsidian API** | Affects rename and backlink updates. The README says *"your vault becomes the agent's working directory"*, which **suggests** raw filesystem — **I did not confirm it in the code.** If it is raw filesystem, that is exactly the argument for keeping the Local REST API ESSENTIAL and Claudian only on top. |
| 17 | Claudian's claim that it **runs no telemetry** | The README and excerpts of `src/` were read. **The bundled `main.js` from the release was not audited.** The claim is the author's — verifiable (MIT, public code), but not measured here. |
| 18 | Whether **Opencode/Pi** can point at a **local model** (fully offline flow) | The README suggests the provider is configurable. **Not tested, not confirmed.** Do not treat it as fact. |

### Added 2026-07-26 — temporal navigation research (section 4b)

| # | Item | Status |
|---|---|---|
| 19 | **No calendar plugin was installed.** Notebook Navigator, Calendar Bases, Chronology, Prisma Calendar, Journals, Daily notes calendar | The entire evaluation is **metadata** — GitHub API, official registry, README and `manifest.json`. **I did not see any of them running.** |
| 20 | **The section 4b `.base` was not executed in a real Obsidian** | The syntax came from the official docs, the `obsidian-bases` skill and public production `.base` files. **The file was never opened in the app.** Treat it as *reviewed*, not *tested*. **Test before trusting it.** |
| 21 | **`sort:` and `groupBy` over a formula** | ❌ **Not officially documented.** Confirmed in public `.base` files and an accepted forum answer. I don't know which version introduced them or whether they're stable API. Same for `cardSize`, `columnSize`, `image`, `imageAspectRatio`. |
| 22 | **Notebook Navigator: the `manifest.json` says "replace the default file explorer", the README suggests coexistence** | ⚠️ **Unresolved contradiction — and it's decisive.** Open: does the calendar work without adopting its explorer? Does it coexist with the native one or replace it? **Resolve before adopting.** |
| 23 | Whether the `Open previous/next daily note` commands **exist in the official documentation** | ❌ The Daily notes help page **only documents `Open today's daily note`**. The existence of the other two and the "only with a daily focused" restriction come from **forum discussions**, not the docs. **Check your own Command Palette.** |
| 24 | Whether the **folder-prefix bug** (commands vanishing from the palette) still occurs on 1.12.7 | Reported in the forum's *Bug graveyard*, **with no resolution status**. The flat-format rule is **conservative**, not confirmed as necessary today. |
| 25 | Locale of `.format("MMMM")` and `.relative()` in Bases | I did not test whether `MMMM` comes out localized. The `YYYY-MM` prefix guarantees the ordering either way. |
| 26 | **Performance** of 5 views with date formulas over hundreds/thousands of dailies | Not measured. |
| 27 | Whether **Calendar Bases** uses the official **Bases API** (`registerBasesView`) | `minAppVersion: 1.10.0` — the version that shipped the Bases API — is strong evidence. **Evidence, not confirmation.** |
| 28 | **Chronology**'s license | The GitHub API returns `NOASSERTION`. **There may be a LICENSE file the detector failed to parse** — I did not open the repository. |
| 29 | Whether **Journals** genuinely **requires** disabling core Daily Notes | The README recommends it. I don't know if it's a technical requirement or author caution. I also don't know what the `v3-ai` branch contains. |
| 30 | When (or whether) the **native Bases calendar view** ships | It's *Planned* on the official roadmap. Obsidian **commits to no date**. No way to estimate. |

Add to these item 31, specific to this kit: ❓ **the `data.json` files for Linter, Local REST API, Omnisearch, Find orphaned files, Tag Wrangler and Advanced URI were not extracted from a real vault** — the forensic dossier covered only Templater, Dataview, Tasks, QuickAdd, Obsidian Git, Calendar, Kanban and Excalidraw. That's why the corresponding files in `obsidian/plugins/` ship **empty**, to be configured through the interface. See `obsidian/README.en.md`.

---

## Links

**Official Obsidian** — ⚠️ `help.obsidian.md` now redirects (301) to `obsidian.md/help`. Use the new domain in new documents.

| Topic | URL |
|---|---|
| Bases (index) | <https://obsidian.md/help/bases> |
| Bases — create | <https://obsidian.md/help/bases/create-a-base> |
| Bases — syntax | <https://obsidian.md/help/bases/syntax> |
| Bases — views | <https://obsidian.md/help/bases/views> |
| Bases — formulas | <https://obsidian.md/help/bases/formulas> |
| Bases — functions | <https://obsidian.md/help/bases/functions> |
| Bases — views API (devs) | <https://docs.obsidian.md/Plugins/Releasing/Bases+views> |
| Properties | <https://obsidian.md/help/editing-and-formatting/properties> |
| Callouts | <https://obsidian.md/help/editing-and-formatting/callouts> |
| Tags | <https://obsidian.md/help/editing-and-formatting/tags> |
| Internal links | <https://obsidian.md/help/linking-notes-and-files/internal-links> |
| Canvas | <https://obsidian.md/help/plugins/canvas> |
| **JSON Canvas 1.0 (spec)** | <https://jsoncanvas.org/spec/1.0/> |
| Daily notes | <https://obsidian.md/help/plugins/daily-notes> |
| Templates | <https://obsidian.md/help/plugins/templates> |
| Sync | <https://obsidian.md/help/plugins/sync> |
| Web Clipper (help) | <https://obsidian.md/help/obsidian-web-clipper> |
| Web Clipper (product) | <https://obsidian.md/clipper> |
| Changelog | <https://obsidian.md/changelog/> |
| Help source in Markdown | <https://github.com/obsidianmd/obsidian-help> |
| Releases | <https://github.com/obsidianmd/obsidian-releases/releases> |
| **Roadmap** (source of the section 4b verdict) | <https://obsidian.md/roadmap/> |
| **Official plugin registry** (where you check whether a fork exists) | <https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugins.json> |
| Download statistics | <https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugin-stats.json> |

**Stack plugins**

| Plugin | Repository | Documentation |
|---|---|---|
| Templater | <https://github.com/SilentVoid13/Templater> | <https://silentvoid13.github.io/Templater/> |
| ↳ settings | — | <https://silentvoid13.github.io/Templater/settings.html> |
| ↳ internal functions | — | <https://silentvoid13.github.io/Templater/internal-functions/overview.html> |
| ↳ user functions | — | <https://silentvoid13.github.io/Templater/user-functions/overview.html> |
| Obsidian Git | <https://github.com/Vinzent03/obsidian-git> | <https://publish.obsidian.md/git-doc> |
| Linter | <https://github.com/platers/obsidian-linter> | <https://platers.github.io/obsidian-linter/> |
| Local REST API + MCP | <https://github.com/coddingtonbear/obsidian-local-rest-api> | (README) |
| ↳ external MCP (alternative) | <https://github.com/MarkusPfundstein/mcp-obsidian> | (README) |
| Claudian (`realclaudian`) | <https://github.com/YishenTu/claudian> | (README + `manifest.json` + `src/providers/claude/types/settings.ts`) |
| ↳ gallery page | <https://community.obsidian.md/plugins/realclaudian> | — |
| QuickAdd | <https://github.com/chhoumann/quickadd> | <https://quickadd.obsidian.guide/> |
| Find orphaned files | <https://github.com/Vinzent03/find-unlinked-files> | (README) |
| Tasks | <https://github.com/obsidian-tasks-group/obsidian-tasks> | <https://publish.obsidian.md/tasks/Introduction> |
| ↳ emoji format | — | <https://publish.obsidian.md/tasks/Reference/Task+Formats/Tasks+Emoji+Format> |
| ↳ **grouping** (includes `group by function` = JS) | — | <https://publish.obsidian.md/tasks/Queries/Grouping> |
| Advanced URI | <https://github.com/Vinzent03/obsidian-advanced-uri> | (README) |
| Omnisearch | <https://github.com/scambier/obsidian-omnisearch> | (README) |
| Tag Wrangler | <https://github.com/pjeby/tag-wrangler> | (README) |
| Excalidraw | <https://github.com/zsviczian/obsidian-excalidraw-plugin> | <https://excalidraw-obsidian.online/> |
| Dataview | <https://github.com/blacksmithgu/obsidian-dataview> | <https://blacksmithgu.github.io/obsidian-dataview/> |
| ↳ DQL structure | — | <https://blacksmithgu.github.io/obsidian-dataview/queries/structure/> |
| ↳ JS API | — | <https://blacksmithgu.github.io/obsidian-dataview/api/intro/> |
| Web Clipper | <https://github.com/obsidianmd/obsidian-clipper> | <https://obsidian.md/help/obsidian-web-clipper> |

**Outside the stack (for reference)**

| Plugin | Repository |
|---|---|
| Calendar 🔴 | <https://github.com/liamcain/obsidian-calendar-plugin> |
| Periodic Notes 🔴 | <https://github.com/liamcain/obsidian-periodic-notes> |
| Notebook Navigator 🟡 *(escape hatch — section 4b)* | <https://github.com/johansan/notebook-navigator> |
| Calendar Bases 🟡 *(re-evaluate at 1.0)* | <https://github.com/edrickleong/obsidian-calendar-bases> |
| Journals 🔴 | <https://github.com/srg-kostyrko/obsidian-journal> |
| Chronology 🟡 | <https://github.com/Canna71/obsidian-chronology> |
| Prisma Calendar 🟡 *(freemium)* | <https://github.com/Real1tyy/Prisma-Calendar> |
| Daily notes calendar 🟡 | <https://github.com/bartkessels/daily-note-calendar> |
| Full Calendar Remastered 🟢 *(events, out of scope)* | <https://github.com/obsidian-full-calendar-remastered/plugin-full-calendar> |
| Kanban 🟠 | <https://github.com/obsidian-community/obsidian-kanban> |
| Datacore 🔴 WIP | <https://github.com/blacksmithgu/datacore> |
| Metadata Menu 🔴 | <https://github.com/mdelobelle/metadatamenu> |
| Janitor ⚠️ | <https://github.com/Canna71/obsidian-janitor> |
| Style Settings | <https://github.com/obsidian-community/obsidian-style-settings> |
| Various Complements | <https://github.com/tadashi-aikawa/obsidian-various-complements-plugin> |
| Copilot | <https://github.com/logancyang/obsidian-copilot> |
| Smart Connections | <https://github.com/brianpetro/obsidian-smart-connections> |

---

**Ready-made configuration files:** `obsidian/` — one `.json` per config file, with `{{FOLDER_NAME}}` placeholders. Start with `obsidian/README.en.md`.
