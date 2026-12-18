# Skills for agents

Small, composable skills for your favorite agent.

### Quick install recommended skills

```sh
npx @agent-native/skills@latest add
```

See the [full CLI docs below](#install).

## Skills At A Glance

- [`/factory`](#factory) (experimental) - Configure connected
  sources, prompts, schedules, and delivery policies.
  - [`/factory-collect`](#factory-collect) - Collect
  feedback, product telemetry, errors, and issues.
  - [`/factory-babysit-pr`](#factory-babysit-pr) -
  Follow one authorized PR through checks and review.
  - [`/factory-review-prs`](#factory-review-prs) -
  Review a PR queue with separate reply, approval, and merge criteria.
  - [`/factory-ship`](#factory-ship) - Publish
  delivery work under configured verification and merge policies.
  - [`/factory-lookback`](#factory-lookback) - Find
  recurring signals and systemic fixes across a chosen time window.
  - [`/factory-human-digest`](#factory-human-digest) (experimental) - Summarize
  work that still needs human judgment across configured sources.
  - [`/factory-watchdog`](#factory-watchdog) - Find
  stalled delivery work and notify when a concrete next step is due.
  - [`/factory-recover`](#factory-recover) - Resume
  interrupted work when its authorization and worktree are still valid.
- [`/an`](#an) - Open and operate Agent-Native apps beside the conversation.
- [`/install-app`](#install-app) - Clone and launch a customizable app.
- [`/find-mods`](#find-mods) - Search the Store for compatible mods.
- [`/apply-mod`](#apply-mod) - Apply or roll back changes on a Git branch.
- [`/publish-mod`](#publish-mod) - Package a source change and share it on GitHub.
- [`/webmcp`](#webmcp) - Open web apps in the built-in browser and use MCP tools first.
- [`/visual-plan`](#visual-plan) - Turn text plans into rich visual plans.
- [`/visual-recap`](#visual-recap) - Turn diffs into interactive visual recaps.
- [`/visual-edit`](#visual-edit) - Open a running local app for visual editing.
- [`/remix`](#remix) - Rebuild part of another website in yours, with live knobs.
- [`/rewind`](#rewind) - Recover recent local screen context through Clips Desktop.
- [`/agent-qa`](#agent-qa) - Verify app journeys and review run evidence with memidex memory.
- [`/agent-watchdog`](#agent-watchdog) - Audit another agent's work.
- [`/plan-arbiter`](#plan-arbiter) - Compare competing plans and choose a direction.
- [`/plow-ahead`](#plow-ahead) - Keep working through ordinary ambiguity.
- [`/efficient-orchestrator`](#efficient-orchestrator) - Keep an expensive model on judgment while cheap agents do the heavy lifting (aliases: `/efficient-frontier`, `/efficient-fable`).
- [`/stay-within-limits`](#stay-within-limits) - Track usage limits before long-running work.
- [`/quick-recap`](#quick-recap) - End work with a clear status signal.
- [`/read-the-damn-docs`](#read-the-damn-docs) - Check authoritative docs before guessing.
- [`/turn-into-app`](#turn-into-app) - Turn a thread, skill, spreadsheet, or Claude/ChatGPT project into a visual Agent-Native app.

## Skill Details

### /factory

**Experimental.** Start with the [Factory guide](docs/factory/README.md), then
open the [full Factory skill](skills/factory/SKILL.md) for agent instructions.

Factory is an experimental set of agent skills for turning feedback, product
telemetry, errors, and delivery signals into policy-gated software changes.
The modules can collect current reports, look back for recurring failures, and
review or ship changes. Configure schedules and separate rules for fixing,
replying, reviewing, approving, merging, deploying, and closing.

```mermaid
flowchart LR
    sources["Feedback and telemetry"] --> collect["/factory-collect"]
    sources --> lookback["/factory-lookback<br/>recurring patterns"]
    collect --> agent["Factory workflow"]
    lookback --> agent
    agent -->|"policy allows"| fix["Isolated fix<br/>checks and verification"]
    agent -->|"unclear or out of scope"| human["Human decision"]
    fix --> pr["Pull request"]
    pr -->|"approval and merge rules"| ship["Ship"]
    pr -->|"needs judgment"| human
    ship -->|"if allowed"| source["Reply or close source item"]
```

#### Configuration at a glance

This abbreviated example uses placeholder scopes and connected tools. Factory
does not install these integrations or create the schedule for you.

```yaml
version: 1
timezone: UTC

sources:
  - id: support
    provider: slack
    scope: channel-id
  - id: errors
    provider: sentry
    scope: organization/project

repositories:
  - id: app
    provider: github
    remote: example/project

workflows:
  collect:
    enabled: true
    sources: [support, errors]
    reply:
      mode: criteria
      require: [one missing detail blocks triage or verification]
      tone: warm and direct
      guidance: Ask one targeted question, then re-triage when an answer arrives.
  lookback:
    enabled: true
    schedule: monthly
    window: last 30 days
    sources: [support, errors]
    implement:
      mode: manual
  human-digest:
    enabled: true
    schedule: weekly
    window: last 7 days
    repositories: [app]
    sources: [support, errors]
    include: [pull-requests, issues, feedback, errors]
    granularity: balanced

skill_prompts:
  factory-ship: |
    Keep release summaries concise and link the verified change.
  factory-human-digest: |
    Group repeated UX concerns, but include a link to every source item.
```

Each Factory skill reads its own optional prompt entry as additional project
guidance. Prompt text cannot authorize an action that its separate policy
blocks.

The [configuration reference](docs/factory/configuration.md) explains the
available YAML fields, source patterns, policies, and host limitations.

### /factory-collect

Start with the [Factory guide](docs/factory/README.md), then read the
[full collect skill](skills/factory-collect/SKILL.md).

### /factory-babysit-pr

Start with the [Factory guide](docs/factory/README.md), then read the
[full PR babysitting skill](skills/factory-babysit-pr/SKILL.md).

### /factory-review-prs

Start with the [Factory guide](docs/factory/README.md), then read the
[full PR review skill](skills/factory-review-prs/SKILL.md).

### /factory-ship

Start with the [Factory guide](docs/factory/README.md), then read the
[full shipping skill](skills/factory-ship/SKILL.md).

### /factory-lookback

Start with the [Factory guide](docs/factory/README.md), then read the
[full lookback skill](skills/factory-lookback/SKILL.md).

### /factory-human-digest

**Experimental.** Start with the [Factory guide](docs/factory/README.md), then
read the [full human digest skill](skills/factory-human-digest/SKILL.md). It
defaults to all configured human-pending work from the last 7 days at balanced
detail; ask for a narrower source type, another date range, or brief or detailed
output.

### /factory-watchdog

Start with the [Factory guide](docs/factory/README.md), then read the
[full watchdog skill](skills/factory-watchdog/SKILL.md).

### /factory-recover

Start with the [Factory guide](docs/factory/README.md), then read the
[full recovery skill](skills/factory-recover/SKILL.md).

### [`/an`](skills/an/SKILL.md)

Open a granted Agent-Native app in the host's inline MCP App or built-in browser
surface, then keep the agent connected to the app's live UI and screen state.
For example, run `/an slides` to open Slides, sign in in that browser
surface, and then ask the agent to create or update the deck. Focused requests
such as `make this bigger` use the Slides selection state and a bounded
readback-verified edit.

The plugin registers Dispatch MCP automatically for Claude and Codex at
`https://dispatch.agent-native.com/mcp`. In ChatGPT, add that same URL as
an OAuth custom connector. The host may need a reload or connector rescan after
installation.

### [`/install-app`](skills/install-app/SKILL.md)

Set up a source checkout with Git and Node 24 or newer. Ask for a custom
Excalidraw to get a local copy and, on macOS, a launcher you can drag to the Dock.

### [`/find-mods`](skills/find-mods/SKILL.md)

Search the Agent-Native Store by app or feature. Check which mods have a
source package and whether they fit your checkout.

### [`/apply-mod`](skills/apply-mod/SKILL.md)

Preview a change with `npx an-mod`, apply it on a separate branch, and verify
the result. The skill also covers resolving conflicts, removal, and rollback.

### [`/publish-mod`](skills/publish-mod/SKILL.md)

Turn an edit into a reusable mod. Validate the package, inspect a dry run,
and publish a pinned Git reference only when authorized.

### [`/webmcp`](skills/webmcp/README.md)

Open a requested URL in the host's built-in browser and use the page's MCP or
WebMCP tools before browser UI automation for app communication or edits. For
example, run `/webmcp slides.agent-native.com make me a new deck about onboarding`
to open Slides and complete the request in that tab. The skill waits for the
user to sign in when needed, then calls the page's `window.__agentNativeWebMcp`
helper from the host's JavaScript evaluator (or a host WebMCP bridge when one
is exposed): one screen read, one smallest mutation, one readback. If neither
is available, it stops before a state-changing click or type fallback and
reports the limitation.

### [`/visual-edit`](skills/visual-edit/README.md)

Open a running local app in Design as URL-backed iframe screens for visual
inspection, route-state exploration, and source-backed editing.

Unlike a static mockup, the canvas stays connected to the app's real routes and
the local bridge. Use `/visual-edit` when a UI needs to be reviewed or changed
in context, including responsive states and multi-screen flows.

Install the skill and Design connector from your app repository:

```sh
npx @agent-native/core@latest skills add visual-edit
```

Try it on one screen, several routes, a complete flow, or responsive sizes:

- `/visual-edit the dashboard at desktop size`
- `/visual-edit compare the dashboard, settings, and reports pages side by side`
- `/visual-edit the onboarding flow from welcome through account created`
- `/visual-edit show the dashboard at desktop, tablet, and mobile widths`

Read the [public Visual Edit README](./skills/visual-edit/README.md) for a
hands-on example, and the [Agent-Native guide](https://github.com/BuilderIO/agent-native/blob/main/skills/visual-edit/README.md)
for the full workflow.

### [`/remix`](skills/remix/README.md)

Take a section, effect, or interaction from one website and rebuild it in your
own site. Design puts the source and your site side by side; select what to take
and where it goes (both at once is fine), and the agent reads the source's
shipped code, rebuilds it with your colors, fonts, and components, and keeps
images, video, and 3D models swappable.

Every shader, WebGL, 3D, or animation effect gets knobs in the Design
inspector's Tweaks section, shown whenever the effect or anything around it is
selected. Your agent can read and set the same values over MCP.
`/remix explain` lays out a small explainer beside the source instead: one live,
tweakable demo per idea.

Install the skill and Design connector from your app repository:

```sh
npx @agent-native/core@latest skills add remix
```

Try:

- `/remix the hero background from stripe.com into my homepage`
- `/remix the pricing table from linear.app into /pricing`
- `/remix explain the scroll animation on this page`

Read the [public Remix README](./skills/remix/README.md) for a worked example.

### [`/rewind`](skills/rewind/README.md)

Use local Clips Rewind screen memory to recover a recent moment: what was said,
what appeared on screen, or what happened just before the current task. It
searches bounded local chapters, transcripts, OCR, and frames first; it is not a
hosted recording archive and does not upload raw local media by default.

Rewind requires macOS, the signed
[Clips Desktop app](https://clips.agent-native.com/download), and a compatible
agent with the local `clips-screen-memory` MCP connection. If you invoke Rewind
before installing Clips, the skill asks permission to open the official install
flow instead of silently installing capture software. Follow the [Rewind setup
and first-test guide](skills/rewind/README.md).

### [`/visual-plan`](skills/visual-plan/README.md)

Turn ordinary text plans into rich interactive visual plans with diagrams, file
maps, annotated code, open questions, and UI/prototype review when useful.

Solves for plans that are too important to bury in chat. The output is
scannable, commentable, and intuitive enough for a human to approve before code
changes start.

<picture>
  <img alt="Visual plan review surface" src="media/visual-plan.png">
</picture>

Visual plans are MDX, customizable with your own components, and are viewed with the [Agent-Native plans app](https://www.agent-native.com/docs/template-plan). In local-files mode, `/visual-plan` writes and serves MDX locally through a localhost bridge instead of uploading plan content to the hosted database. [Source here](https://github.com/BuilderIO/agent-native/)

### [`/visual-recap`](skills/visual-recap/README.md)

Turn a branch, commit, or PR diff into an interactive visual recap with
annotated diffs, diagrams, API/schema summaries, file maps, UI state summaries,
and focused review notes.

Solves for diffs that hide the shape of the change. Reviewers can understand
contracts, architecture moves, schema changes, and UI impact before diving into
raw line-by-line review.

<picture>
  <img alt="Visual recap review surface animation" src="media/visual-recap.gif">
</picture>

Visual recaps are MDX, customizable with your own components, and are viewed with the [Agent-Native plans app](https://www.agent-native.com/docs/template-plan). [Source here](https://github.com/BuilderIO/agent-native/)

You can also install a GitHub action for these to be automatically generated for every PR with

```sh
npx @agent-native/skills@latest add
```

![Example of a visual plan posted to a PR](https://cdn.builder.io/api/v1/image/assets%2FYJIGb4i01jvw0SRdL5Bt%2Fcf9bac396cf24a4ba976fc331af6fc5d)

### /agent-qa

Run selected web, Android or iOS regressions in an existing agent-qa project,
or review saved failures and memidex provenance without rerunning tests.
[agent-qa](https://github.com/vostride/agent-qa) from vostride combines
natural-language tests with advanced memory and self-improvement.

Read the [agent-qa skill](skills/agent-qa/SKILL.md) for execution boundaries,
evidence review and reporting. Requires the project's installed CLI and
configuration; live tests also need the target application and providers.

### [`/agent-watchdog`](skills/agent-watchdog/README.md)

Audit another agent's work from a Codex session, Claude Code transcript, PR,
branch, or run summary.

Solves for cross-agent handoffs: watch until done, reconstruct what was asked,
check what actually changed and verified, report gaps, and optionally make
narrow fixes.

### [`/plan-arbiter`](skills/plan-arbiter/README.md)

Compare competing agent plans and choose one executable direction.

Solves for multi-agent planning loops where Codex, Claude Code, or other agents
produce separate strategies. The output is a decision memo with the winning or
hybrid plan, rejected alternatives, verification gates, and executor
recommendation.

### [`/plow-ahead`](skills/plow-ahead/README.md)

Keep working through ordinary ambiguity and finish with a clear decision recap.

Solves for explicit autonomy requests: the agent converts routine questions into
assumptions, proceeds with conservative choices, validates the work, and recaps
the decisions it made without stopping.

### [`/efficient-orchestrator`](skills/efficient-orchestrator/README.md)

Run an expensive model (Claude Fable or Opus, OpenAI Astra or Sol) as the
orchestrator, architect and final judge while cheaper agents (Haiku or Sonnet,
Terra or Luna) handle token-heavy research, coding, QA and log reduction. It runs
only when invoked by name; `/efficient-frontier` and `/efficient-fable` are
aliases.

Solves for expensive-model waste without unrequested fan-out: the premium model
spends tokens on judgment, and helpers stay capped and short-lived.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="skills/efficient-orchestrator/assets/fable-orchestrator-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="skills/efficient-orchestrator/assets/fable-orchestrator.png">
  <img alt="Orchestrator diagram" src="skills/efficient-orchestrator/assets/fable-orchestrator.png">
</picture>

### [`/stay-within-limits`](skills/stay-within-limits/README.md)

Check current 5-hour and weekly usage before substantial work and between
parallel waves, then pause new execution at 95% until the active window is clear
enough to continue.

Solves for long-running agent sessions that accidentally exhaust the current
budget window mid-task instead of pausing cleanly and resuming with a
self-contained plan.

### [`/quick-recap`](skills/quick-recap/README.md)

Add a concise final status block convention so every completed response ends
with a clear green, yellow, or red work-state signal.

Solves for ambiguity at the end of agent work: done, pending a specific
non-routine step, or blocked on the user.

Example green status:

```md
🟢 Updated quick recap docs with output examples
```

Example yellow status:

```md
🟡 Code updated, set PROVIDER_WEBHOOK_SECRET before testing webhooks
```

### [`/read-the-damn-docs`](skills/read-the-damn-docs/README.md)

Make agents web-search for authoritative docs before they guess from stale model
memory.

Solves for version drift and API folklore: package installs, framework config,
SDK imports, provider limits, auth, security, billing, data, migrations, deploys,
and repo-specific contracts all require a docs pass before implementation. For
external APIs and current product behavior, web search for official docs is
usually the first move.

### [`/turn-into-app`](skills/turn-into-app/README.md)

Give a workflow you have already proven the face of an app and the brain of an
agent. Turn a thread, a skill, a spreadsheet, or a Claude or ChatGPT project
into a visual Agent-Native app that opens on your world, populated: a week grid
for scheduling work, a board for stages, a live workbench for a spreadsheet
model, a triage queue with a drafted reply. Buttons sit on the objects they act
on, so you click, watch the agent work, and see the result land back in the app.

A form under a step bar is the failure it is built to avoid. The skill picks the
app's shape from the source, commits to a visual direction with real light and
dark tokens, seeds realistic sample data, builds the agent moments into the
objects, and reviews its own screenshots at desktop and phone sizes before it
hands the app back.

<picture>
  <img alt="Before and after: a form and a plain table become a findings workbench, a spreadsheet workbench with sliders and a chart, and a call-prep queue" src="media/turn-into-app-before-after.png">
</picture>

Install it, then try one of these:

```sh
npx @agent-native/skills@latest add --skill turn-into-app
```

- `/turn-into-app` at the end of a thread
- `/turn-into-app /some-skill` to package a skill
- `/turn-into-app ./forecast.xlsx` to turn a spreadsheet into a workbench
- `/turn-into-app ./project-export/` to turn a Claude or ChatGPT project into an app

It builds and verifies locally in Claude Code, Codex, Cursor, and other coding
agents; Claude and ChatGPT on the web hand a bounded brief to Builder through
Dispatch. Read the [full guide](skills/turn-into-app/README.md).

## Install

Run the installer:

```sh
npx @agent-native/skills@latest add
```

The picker shows the full catalog, with the recommended skills preselected.
Toggle any additional skills you want.

The installer walks you through the choices:

- Which skills to install.
- Where visual plans and recaps should live: hosted shareable links
  (recommended), local files only, or a self-hosted/custom Plan app.
- Agent Skills through the shared `.agents` path for Codex, Pi, Cursor,
  OpenCode, GitHub Copilot / VS Code, and similar agents, plus Claude Code's
  native skills path when selected.
- User-level or project-level install.
- Whether to add managed `AGENTS.md` / `CLAUDE.md` instruction blocks when the
  selected skills have always-on guidance.
- Whether to add the PR Visual Recap GitHub Action when `/visual-recap` is
  selected.
- Whether to configure a compatible local agent connection when `/rewind` is
  selected. The installer does not install Clips Desktop. If it is missing,
  invoking Rewind asks permission to open the official download flow; capture
  remains disabled until you turn it on in the Clips tray.

Skip the picker with `--skill`:

```sh
npx @agent-native/skills@latest add --skill quick-recap
npx @agent-native/skills@latest add --skill visual-recap --with-github-action
npx @agent-native/skills@latest add --skill rewind
npx @agent-native/skills@latest add --skill webmcp
npx @agent-native/skills@latest add --skill find-mods
```

You can also use Vercel's `skills` CLI for a plain skill-folder copy:

```sh
npx skills@latest add BuilderIO/skills --skill quick-recap
```

Do not use the plain-copy installer for Rewind: it cannot configure the local
`clips-screen-memory` connection. Use `@agent-native/skills` or
`@agent-native/core` for a complete Rewind setup.

That installer is useful for quick copying, but it does not add the managed
`AGENTS.md` / `CLAUDE.md` instruction blocks or the PR Visual Recap GitHub
Action that pair well with these skills.

### Install in Claude Cowork

This repo is also a Claude plugin marketplace for Cowork. To install the
shareable, updatable plugin in Cowork:

1. Open `Customize` > `Plugins` > `Add marketplace`.
2. Enter `BuilderIO/skills` (or `https://github.com/BuilderIO/skills`).
3. Install `Builder Skills` and enable the `webmcp` skill.

Invoke the installed skill with its plugin namespace:

```text
/builder-skills:webmcp slides inspect the current screen without editing
```

For Team and Enterprise workspaces, an organization admin can provision the
marketplace or plugin for everyone. Cowork does not currently expose a
supported CLI command for installing an account-level plugin; the marketplace
is shared through Git, while each Cowork user installs it from `Customize`.

### Install in Claude Code

This repo is also a [Claude Code plugin
marketplace](https://code.claude.com/docs/en/plugin-marketplaces). To install
all of the skills as a managed, updatable plugin, run these inside Claude Code:

```sh
/plugin marketplace add BuilderIO/skills
/plugin install builder-skills@builder-skills
```

The skills are then namespaced under the plugin (for example,
`/builder-skills:quick-recap`). Pull future updates with:

```sh
/plugin marketplace update builder-skills
```

The plugin installs Rewind's instructions only; it cannot configure the local
Clips Screen Memory MCP connection. When invoked, Rewind can ask permission to
open the official Clips Desktop installer, but it must not install or enable
capture silently. After Clips is installed and Rewind is enabled, also run:

```sh
npx @agent-native/core@latest skills add rewind --client claude-code --scope user --yes
```

Treat Rewind as unavailable until `screen_memory_status` succeeds.

This path does not add the managed `AGENTS.md` / `CLAUDE.md` instruction blocks
or the PR Visual Recap GitHub Action; use the `npx @agent-native/skills`
installer above if you want those.
