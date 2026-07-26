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
| **Web Clipper** | *(browser extension, not a plugin)* | Captures web pages as Markdown with frontmatter already filled in | ✅ **ESSENTIAL** | 🟢 Official from Obsidian — push 2026-07-24 | <https://obsidian.md/clipper> |
| **QuickAdd** | `quickadd` | *Capture* and *Template*: fast human entry point | 🔵 **RECOMMENDED** | 🟢 Alive — release 2.19.1 on 2026-07-11, push 2026-07-26 | <https://github.com/chhoumann/quickadd> |
| **Find orphaned files and broken links** | `find-unlinked-files` | Report of orphaned pages and broken links — input for the lint | 🔵 **RECOMMENDED** | 🟢 Alive — push 2026-07-26 | <https://github.com/Vinzent03/find-unlinked-files> |
| **Tasks** | `obsidian-tasks-plugin` | Tasks with automatic dates and custom statuses | 🔵 **RECOMMENDED** | 🟢 Alive — release 8.3.0 on 2026-07-23, push 2026-07-24 | <https://github.com/obsidian-tasks-group/obsidian-tasks> |
| **Advanced URI** | `obsidian-advanced-uri` | `obsidian://` URIs for external automation | 🔵 **RECOMMENDED** | 🟢 Alive — push 2026-07-26 | <https://github.com/Vinzent03/obsidian-advanced-uri> |
| **Omnisearch** | `omnisearch` | BM25-ranked search, typo-tolerant | 🟡 **OPTIONAL** | 🟢 Alive — release 1.29.3 on 2026-05-24, push 2026-07-23 | <https://github.com/scambier/obsidian-omnisearch> |
| **Tag Wrangler** | `tag-wrangler` | Rename/merge tags, updating the whole vault | 🟡 **OPTIONAL** | 🟠 Stalled — last push 2025-05-14 | <https://github.com/pjeby/tag-wrangler> |
| **Excalidraw** | `obsidian-excalidraw-plugin` | Freehand drawing, saved as `.excalidraw.md` | 🟡 **OPTIONAL** | 🟢 Alive — release 2.25.3 on 2026-07-09, push 2026-07-26 | <https://github.com/zsviczian/obsidian-excalidraw-plugin> |
| **Dataview** | `dataview` | Inline fields and DQL — **escape hatch**, with JS disabled | 🟡 **OPTIONAL** | 🟠 **Stagnant** — last release 0.5.70 on **2025-04-07** | <https://github.com/blacksmithgu/obsidian-dataview> |

### Community — outside the stack

| Plugin | `id` | What it's for | Verdict | Maintenance (2026-07-26) | Link |
|---|---|---|---|---|---|
| **Calendar** | `calendar` | Sidebar calendar widget for navigating dailies | 🔴 **AVOID** | 🔴 **Abandoned** — last push **2024-06-22**; last tagged release is `2.0.0-beta.2`, from **2021-04-20** | <https://github.com/liamcain/obsidian-calendar-plugin> |
| **Kanban** | `obsidian-kanban` | Kanban boards in Markdown | 🔴 **AVOID** | 🟠 Last release **2.0.51 on 2024-05-31**; **548 open issues**; README says it is **looking for a maintainer** | <https://github.com/obsidian-community/obsidian-kanban> |
| **Periodic Notes** | `periodic-notes` | Daily/weekly/monthly notes | 🔴 **AVOID** | 🔴 **Abandoned** — release `1.0.0-beta.3` from **2022-04-14**, push 2024-08-23 | <https://github.com/liamcain/obsidian-periodic-notes> |
| **Datacore** | — | Dataview's successor, 10× to 100× faster | 🔴 **AVOID for now** | Version **0.1.29**, self-declared *work-in-progress* | <https://github.com/blacksmithgu/datacore> |
| **Metadata Menu** | `metadata-menu` | Enforces schema and types on frontmatter, with validation | 🔴 **AVOID in this case** | Alive, but creates a **second source of truth** about the schema | <https://github.com/mdelobelle/metadatamenu> |
| **Janitor** | `janitor` | Maintenance sweep with **bulk deletion** | 🔴 **AVOID** | Alive (release 1.1.3 on 2026-05-03), but **destructive** | <https://github.com/Canna71/obsidian-janitor> |
| **Style Settings** | `obsidian-style-settings` | UI for a theme's CSS variables | 🟡 Only if the theme requires it | 🟠 Last release **1.0.9 on 2024-08-24** | <https://github.com/obsidian-community/obsidian-style-settings> |
| **Copilot** | `copilot` | LLM chat inside Obsidian | 🟡 Redundant | Alive | <https://github.com/logancyang/obsidian-copilot> |
| **Smart Connections** | `smart-connections` | Related notes by semantic similarity | 🟡 Redundant | Alive | <https://github.com/brianpetro/obsidian-smart-connections> |

Copilot and Smart Connections are redundant for a reason specific to this kit: **the vault is already operated by an external agent more capable than any embedded chat.** The only real gain would be Smart Connections surfacing connections the agent wouldn't think to look for — at the cost of generating embeddings for the whole vault and maintaining a parallel index nobody audits.

❓ **Not verified:** the privacy policy of either, whether they send vault content to external APIs by default, and the cost. **Check before pointing either of them at a vault with sensitive data** — data-protection obligations are yours, not the plugin's.

---

## 3. The three rejections that hurt

Rejecting a popular plugin demands justification. The three below appear in practically every Obsidian tutorial you'll find.

### Calendar — abandoned, and its successor died too

Last push to the repository: **2024-06-22**. More than two years. The last tagged release on GitHub is from **April 2021**. The 2.9 million downloads are accumulated historical weight, not a sign of life.

Worse than the date: Calendar's own README declares that the weekly notes feature was **deprecated and moved to Periodic Notes** — *"In the future, the functionality will be removed from the Calendar plugin."* And **Periodic Notes is equally abandoned**: last release in April 2022, last push in August 2024.

**In other words: Calendar points to a successor that also died.** It's an unmaintained plugin that participates in **file creation** — the worst possible category of technical debt in an automated vault.

**What to use instead:** the core **Daily notes** plugin already creates and names the dailies. The `Daily notes: Open previous/next` commands cover navigation. And a **Base with a list view over the journal folder, sorted by `file.name`**, gives a chronological index better than the widget — because it's filterable, sortable, and the LLM can maintain it.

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
| ` ```dataviewjs ` | 🔴 Arbitrary JS executed **on opening the note** | **Off** |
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

**If duplication appears:** turn on *Templater compatibility mode* in QuickAdd's settings, or remove the folder template for that specific folder and let QuickAdd handle creation alone.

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
| 13 | **Tasks** | Community | — | ✅ | Only if there's real task management. Otherwise, checkbox + Bases is enough. |
| 14 | **Advanced URI** | Community | — | ✅ | Bridge to external automation. |
| 15 | **Omnisearch** | Community | — | 🟡 | Typo-tolerant search. Comfort, not necessity. |
| 16 | **Tag Wrangler** | Community | — | 🟡 | Taxonomy hygiene. ⚠️ stalled since 2025-05. |
| 17 | **Excalidraw** | Community | — | 🟡 | Only if **you** are going to draw by hand. The LLM prefers Canvas. |
| 18 | **Dataview** | Community | — | 🟡 | Targeted escape hatch. **JS off.** Stagnant since 2025-04. |
| 19 | **Style Settings** | Community | — | 🟡 | Only if the theme requires it. |
| 20 | **Kanban** | Community | — | 🔴 | MD format is safe, but it's looking for a maintainer. A `cards` Base covers it. |
| 21 | **Calendar** | Community | — | 🔴 | **Abandoned since 2024-06.** Don't include. |
| 22 | **Periodic Notes · Datacore · Metadata Menu · Janitor** | Community | — | 🔴 | Abandoned · WIP · duplicated schema · destructive. |
| 23 | **Copilot · Smart Connections · Homepage · Various Complements** | Community | — | 🟡 | Comfort. None is structural. |

### 🪶 Minimal stack — core + 1 community plugin

> **Bases · Daily notes · Canvas · Templates · Properties · Backlinks · Graph · Tags · Search · File recovery — and Obsidian Git.**

Everything is core, except Git. It survives any Obsidian update. Zero risk of an abandoned plugin.

**And it's surprisingly complete in 2026**, precisely because Bases closed the gap Dataview used to fill. A functional Memex vault built on just this is viable — it isn't a "toy" stack.

**What's missing:** automatic per-folder template application, frontmatter normalization, fast capture, orphan detection, and agent operation via MCP.

### 🎛️ Full stack — minimal + 8 community plugins + 1 extension

> **+ Templater · Linter · Local REST API (MCP) · QuickAdd · Find orphaned files · Tasks · Advanced URI · Omnisearch · Tag Wrangler — and the Web Clipper (browser extension).**

The vault becomes a maintained system: every note is born with a schema (Templater), is normalized (Linter), has an entry point (QuickAdd + Web Clipper), is auditable (Find orphaned files) and is agent-operable (MCP).

**Accepted cost:** 9 external dependencies. All verified alive as of July 2026, **except Tag Wrangler** — stalled for 14 months, but small in scope and with no proprietary format, so the risk is low: if it breaks, you don't lose data.

### Adoption order

**Start with the minimal stack.** Install it, use it for a few weeks, and only then add — **one at a time**, in this order:

| Order | Add | When |
|---|---|---|
| 1 | **Templater** (folder templates) | As soon as there are more than two typed folders. Biggest single gain in the stack. |
| 2 | **Linter** (YAML rules only) | As soon as the LLM starts writing in volume. Before that there's no divergence to fix. |
| 3 | **Local REST API + MCP** | When you want the agent operating inside Obsidian instead of through the filesystem. |
| 4 | **QuickAdd + Web Clipper** | When the bottleneck becomes content **intake**, not organizing it. |
| 5 | **Find orphaned files** | When the vault passes ~150 notes — below that you spot orphans by eye. |
| 6 | **Tasks · Advanced URI · Omnisearch · Tag Wrangler** | Only on proven demand. Each solves a specific pain; without the pain, it's a free dependency. |

**Don't install:** Calendar, Periodic Notes, Datacore, Metadata Menu, Janitor.
**Install with a declared caveat:** Dataview (with JS off, as an escape hatch) and Kanban (knowing it's looking for a maintainer).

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

Add to these item 16, specific to this kit: ❓ **the `data.json` files for Linter, Local REST API, Omnisearch, Find orphaned files, Tag Wrangler and Advanced URI were not extracted from a real vault** — the forensic dossier covered only Templater, Dataview, Tasks, QuickAdd, Obsidian Git, Calendar, Kanban and Excalidraw. That's why the corresponding files in `obsidian/plugins/` ship **empty**, to be configured through the interface. See `obsidian/README.en.md`.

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
| QuickAdd | <https://github.com/chhoumann/quickadd> | <https://quickadd.obsidian.guide/> |
| Find orphaned files | <https://github.com/Vinzent03/find-unlinked-files> | (README) |
| Tasks | <https://github.com/obsidian-tasks-group/obsidian-tasks> | <https://publish.obsidian.md/tasks/Introduction> |
| ↳ emoji format | — | <https://publish.obsidian.md/tasks/Reference/Task+Formats/Tasks+Emoji+Format> |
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
