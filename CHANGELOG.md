# Changelog

## 0.6.2 — 2026-11-30

- The chat says why a request failed: new labels `signIn` (401), `forbidden` (403) and `rateLimited` (429), next to
  `tooLong` (413) and `error` (anything else). English defaults; pass your own in `labels`.
- Every default dopus ships is English: the chat labels, the server's messages, the prompts, and now also the example
  locale note in the `agent/prompts/app.ts` that `init` writes (it was Korean).
- `DEFAULT_LABELS` is exported from `dopus/react`, so an app can list every key it may translate. dopus still ships no
  translations: README "Translating the chat" shows how to pass an i18n library's strings.

## 0.6.1 — 2026-11-23

0.6.0 was tagged but never published: its release run stopped before npm (the workflow did not install the Firefox
and WebKit browsers its tests now use). 0.6.1 is the same code with that fixed.

- **Removed `dopus infra aws | cloudflare | gcp`.** dopus is the agent inside your Next.js app; deploying the app is
  yours. Files it already wrote keep working. The README's "Hosting" says what the route needs (streaming,
  `maxDuration`, the secrets).
- `sseChannel(url)` and `pollingChannel(url, { intervalMs })` in `dopus/react`: ready-made channels for background jobs.
  The polling one asks only while the chat waits for a job and also picks up a job that finished while the page was
  away. A channel's `subscribe` now gets `{ waiting }` as a second argument; a channel that throws is logged instead
  of breaking the chat.
- README: shorter. Background jobs follow permissions; recipes (RAG, spreadsheets, images and PDFs, large files, AI
  gateway) moved to `docs/recipes.md`, upgrade notes to `docs/upgrading.md`.

## 0.5.0 — 2026-11-20

Security defaults changed; see "Upgrading to 0.5" in docs/upgrading.md.

- **A missing approval secret no longer turns approvals off.** If any tool has `confirm` and neither
  `DOPUS_APPROVAL_SECRET` nor `approvalSecret` is set, every request is refused (500) and `onError` says why. Before,
  approvals were silently unsigned, so a forged request body could run a `confirm` tool without the user's click.
  `insecureApprovals: true` restores the old behaviour, for local experiments only.
- **Requests from other sites are refused.** The route accepts only `content-type: application/json` (415) and only
  same-origin browser requests (403), by `Sec-Fetch-Site`, else `Origin`. Requests with neither header are accepted.
  `allowedOrigins` admits other origins.
- **Approvals are bound to the user and expire.** dopus signs each approval card with the signed-in user's id and an
  expiry (`approvalMaxAge`, default 600 seconds), on top of the AI SDK's signature. An answer from another user's
  session, after the card expired, or with a tampered signature closes the card as "Not run" (the model reads why and
  can ask again). Cards signed by 0.4 count as not run.
- **"Approve all" is off by default.** `approvals({ approveAll: true })` turns it back on. One approval for several
  calls made it easy to pass a call that a prompt injection slipped in.
- README: `runtime` overrides the browser's `page` and `locale`, so it can hide a secret path segment.

## 0.4.0 — 2026-11-20

- `dopus init` writes imports through your tsconfig path alias when one points at the project root or `src/`
  (`import agent from '@/agent.config'`, `import '@/components/agent/agent-chat.css'`), so projects that forbid
  relative imports need no tsconfig changes. Without such an alias it uses relative paths as before.
- `dopus update` ignores formatting: a copy your formatter rewrote (quotes, semicolons, line breaks, trailing commas) or
  whose imports use your alias counts as untouched and is updated, instead of being reported as "has your changes".
  The new chat wrapper keeps your stylesheet import path.
- `requireUser: true` in `defineAgent`: when `identify` returns `undefined`, the request gets a 401 before the model,
  `beforeRequest` or `runtime` run. `defineAgent` throws if `identify` is missing.
- README: typing the user with `declare module 'dopus' { interface AgentUser { ... } }`, an agent for one part of the
  app (admin console), and a check to do before registering a function: that it authorizes itself.

## 0.3.3 — 2026-11-19

- Fix: `attachments({ maxFiles, maxSize })` with a value that is not a positive number (NaN from a parsed env var, 0,
  Infinity) switched the limit off; it now uses the default. A fractional `maxFiles` is rounded down.
- Fix: the starter suggestions are disabled while a message is being sent or an upload holds Send (a click there did
  nothing). New rule `.dopus-suggestion:disabled` in `agent-chat.css` (`dopus update` refreshes an untouched copy).
- `check-build` also follows dynamic imports in arrow functions (`() => import('./x.js')`), so a future code-split
  chunk cannot slip client code into the server build unchecked.
- package.json: description and keywords for npm search.

## 0.3.2 — 2026-11-16

- `callOptions` can be a function `(request, { user }) => options`, run per request after `beforeRequest`: e.g. the
  user's id as AI gateway metadata (`cf-aig-metadata`). The object form works as before. New type `CallOptions`.
- README: using an AI gateway (Cloudflare AI Gateway) through the provider's `baseURL`.
- README: reading images and PDFs through a tool (one model call that sees the file, an answer that stays short in
  the history), and reading large files as a background job.

## 0.3.1 — 2026-11-13

- Fix: a background job that finished while an approval card was open could make the approved call not run. The
  follow-up went out in the moment between the user's answer and the approval being sent back, which made the card
  stale. Follow-ups now also wait while an answered card has not been sent back. (Since 0.2.6.)
- "New chat" drops files picked but not sent. Plugins get an `onNewChat` hook for their own drafts.
- Attachment chips keep their status ("Uploading…", the size, the error) on one line; a long name gives way instead.
  New class `.dopus-attachment-status` in `agent-chat.css` (`dopus update` refreshes an untouched copy).
- `dopus update`: the note for an edited 0.2.x chat file now fits what is on disk. It only says "replace it with
  agent-chat.tsx.new" when that file was written; when you skipped, or in a dry run, it says how to get one.
- Example app: background jobs can run on a separate worker server (`worker/server.mjs`) that reports back to the app
  and rings the browser on its own stream, with browser tests for it (`test:ui:channel`).

## 0.3.0 — 2026-11-13

- Chat UI plugins: the chat UI now lives in the package (`dopus/react`: `AgentChat`, `AgentWidget`), and
  `components/agent/agent-chat.tsx` is a thin wrapper that picks plugins. `definePlugin` and the `ChatPlugin` types
  let an app add its own parts (a card for one tool, a footer, something in the composer); plugins are tried in array
  order and the first that renders wins.
- Plugins in `dopus/plugins`: `toolLog()` (tool lines; `details`, `hide`, `title`), `approvals()` (approve / decline
  cards; `approveAll`, `describe`) and `attachments()`.
- Behaviour change: a client that sends `dopus` without `approvals: true` no longer gets confirm tools. Every tool with
  `confirm` (a boolean or a function) is left out for it. The chat UI sends `approvals: true` when `approvals()` is in
  its plugins; a client that sends no `dopus` field at all (0.2.x copies, `useChat` UIs, tests) is unchanged. A custom
  client that sends `dopus: {}` should send `dopus: { approvals: true }`.
- Attachments: `attachments({ upload })` uploads a picked file to your own storage and sends a `data-dopus-file`
  reference (`id`, `name`, `type`, `size`). The server validates the parts (at most 10 per message, field lengths) and
  tells the model the name and `fileId`; the tool that reads the file checks the owner.
  In the composer the file chips take their own row above the input, and a long name is cut with an ellipsis, so the
  input and Send stay usable; a chip's upload status is announced to screen readers. The model-facing file line
  replaces control characters in the type as well as the name.
- A confirmation closed because the client has no approval UI is recorded as "Not run: this chat cannot ask the user
  for approval." (it said the user had no access). Job follow-ups no longer wait on an approval card the chat cannot
  show.
- `agent-chat.css` has 11 commented sections, one per part of the chat and per plugin.
- `dopus update`: an untouched 0.2.x `agent-chat.tsx` is replaced with the thin wrapper; an edited one keeps working
  and the wrapper is written next to it as `agent-chat.tsx.new`. For that case `update` says to replace the old file
  with the `.new` one and carry your changes over as CSS, labels or plugins, rather than to merge the two.
- The template wrapper passes `plugins={props.plugins ?? plugins}`, so an explicit `plugins={undefined}` keeps the
  default plugins.
- README: Chat UI rewritten (plugins, your own plugin, styling, attachments with a spreadsheet recipe, upgrading from
  0.2) and a new "Search your documents (RAG)" section.
- Example app: `attachments()` with an `/api/files` upload route and a `describeFile` tool that checks the owner.

## 0.2.14 — 2026-11-12

- Fix: `onFinish` gave a new reply the id `''` (only a reply continued after an approval had an id), so saving
  `newMessages` by id, as the README shows, put every reply of a user on one row. Replies now get an id, the same
  one the browser has. Found by the example's new tests against a real Postgres.
- An approval the server does not run because the user signed out or lost access (in another tab) now closes the
  card in the browser too. It used to stay "Approved" as if about to run; the chat UI shows it as "Not run".
- README: how several tabs of the same user behave. The example app has browser tests for it (own conversation per
  tab, sign-out or another sign-in in another tab, the same card approved twice, jobs followed up in one tab only).
- Example app: chat history in Postgres when `DATABASE_URL` is set (`db/schema.sql`, `lib/chat-db.ts`), with browser
  tests against a real database (`test:ui:db`, local only).

## 0.2.13 — 2026-11-12

- Tools for some roles only: `defineTool(fn, { ..., access: (user) => user.role === 'admin' })`. The tool is offered
  only to signed-in users `access` allows; for everyone else it is left out entirely (name, description, and no
  note that something was held back), so the agent cannot mention it. Anonymous users never get it; without
  `identify` it is never offered. An approval answered after the user lost access is not run; a throwing `access`
  hides the tool and goes to `onError`. A tool cannot be both `public` and limited by `access`.
- Types: `onToolCall` in `defineAgent` is typed per tool (`event.tool === 'cancelOrder'` narrows `input` and
  `output`), and `AgentUIMessage<typeof agent>` types the tool parts of chat messages for app code (saved history,
  custom rendering). Also exported: `ToolInput`, `ToolOutput`, `InferAgentUITools`. A tool's output type follows
  its `output` option.
- `onToolCall` no longer reports a declined call for a tool the user may not use (the browser could name any tool).
- Example app: dana is the shop admin and gets `listAllOrders` (`access`); the live check covers it.

## 0.2.12 — 2026-11-12

0.2.11 was tagged but never published (the release run could not install its test browser during an Ubuntu
mirror outage); its changes ship here.

- Public tools: `defineTool(fn, { ..., public: true })` offers a tool to users who are not signed in. With `identify`
  defined and returning `undefined`, only public tools reach the model, and the prompt tells it the rest needs
  sign-in. An approval for a member tool that arrives after the user signed out is not run. Without `identify`
  nothing changes (every tool is offered; `defineAgent` warns if `public` is used).
- Behavior change for apps that define `identify`: anonymous users no longer get tools that are not marked `public`.
  Mark the ones visitors should keep.
- Example app: `identify` from the session cookie, `getCurrentUser` is public.
- CI and release: if apt cannot install Playwright's extra packages (mostly fonts), Chromium is installed without
  them instead of failing the run.

## 0.2.10 — 2026-11-11

- `onFinish` also gives `conversationId` (the id of the conversation's first message: stable across reloads with
  `history`, new after "New chat") and `newMessages` (what this request added: the user's message and the reply;
  after an approval, the same reply continued, so upsert by id). With `user` from `identify`, that is everything
  needed to save chats on the server, append-only. README: database recipe updated.

## 0.2.9 — 2026-11-11

- Chat history: the chat UI takes `history={{ load, save }}` to keep the conversation across reloads; off by default.
  Where it goes is the app's choice: the README has a sessionStorage recipe (keyed per user) and a database one.
  The server's `onFinish` event now also carries `messages`, the whole conversation after the reply, so it can be
  saved where the user is known. Existing projects: `dopus update`.
- Tests: browser tests of the copied chat UI (Playwright, scripted model) run in CI and before every release:
  approve, decline, approve all, cards left open while the user writes (including one approved, the 0.2.8 bug),
  background job follow-up, the unread dot, the over-long message. The example app gained a background export job
  with an SSE channel.
- Example app: its in-memory store lives on `globalThis`. A production build loaded the module separately for the
  pages and the agent route, so the page did not show changes the agent made (the browser tests found this; apps
  with a database are not affected).

## 0.2.8 — 2026-11-11

- Fix: typing a new message while approval cards were open broke the chat. The model lost its own proposal and
  asked for the same changes again, and once one of those older cards had been approved, every later request in that
  conversation failed with a missing tool result (after newer approved tools had already run, so the chat lost
  their record). The route now settles cards in older messages before the model runs: still open or approved but
  never run → "not run" (a stale approval is never executed), declined → denied. Conversations already in that state
  work again.
- Core prompt: only the Approve button approves; a chat message is not an approval. When the user says to go ahead,
  the agent calls the tool again so a card appears.
- Chat UI: cards in older messages show "Not run" instead of live buttons, and "Approve all / Decline all" appear
  under two or more open cards (`labels.notRun`, `approveAll`, `declineAll`). Existing projects: `dopus update`.

## 0.2.7 — 2026-11-11

- `dopus update`: brings the files `init` copied (chat UI, route, preset prompt) up to the installed version's
  templates. Untouched copies are replaced; files you edited are never replaced without asking (diff, keep and save
  the new template as `<file>.new`, replace, or skip). `--dry-run`, `--yes` (edited files get `.new`), `--force`,
  `--no-install`. `agent.config.ts`, `app.ts` and `.env.local` are never touched. It recognises untouched copies
  from every release since 0.1.0, so existing projects can upgrade straight from any of them.
- Chat UI: the widget launcher shows a dot when a reply finishes while the panel is closed (e.g. the agent continuing
  after a background job), cleared when opened; `labels.unread`, and an `onReply` callback on `AgentChat`.

## 0.2.6 — 2026-11-11

- Background jobs: `defineTool(fn, { job: (result) => result.jobId })` marks a tool that starts work elsewhere (a
  Lambda, a queue) and returns at once. Give the chat UI a `channel` (Supabase Realtime, WebSocket, SSE, polling) and
  the agent continues by itself when the job finishes: the UI sends back only the job ID, the server writes the notice
  the model sees, and the agent reads the result with your own tool. Only jobs started in that chat are acted on,
  automatic follow-ups are capped (`maxJobFollowUps`, default 3), and confirmed tools still need approval.
- Existing projects: copy `templates/ui/agent-chat.tsx` and `agent-chat.css` to get the `channel` prop.
- Docs: dopus is positioned as a lightweight agent for Next.js. README states what it is for, what is out of scope
  (running long work itself, autonomous or multi-agent flows, built-in memory/RAG, other frameworks, running the
  agent outside the app) and how to design tools for it (few, fast, small results, batch instead of loop).
- Package description updated to match.

## 0.2.5 — 2026-11-11

- Hooks: `beforeRequest` (return a `Response`, e.g. 429, to stop before the model runs), `onToolCall` (every tool call
  with outcome `success` / `error` / `denied`, input, output or original error, duration) and `onFinish` (token usage
  summed over the request's steps, model, steps, duration). Hook errors go to `onError` and never break the chat.
- Chat UI: assistant replies render as Markdown (`react-markdown` + `remark-gfm`, installed by `init`). Raw HTML is
  never rendered, images show only alt text, links keep only http(s), mailto and relative URLs. Claude's tables and
  bold text showed as raw `|` and `**` before.
- Chat UI: a "New chat" button (`labels.newChat`), and a 413 from the size limits shows `labels.tooLong` with a new-chat
  action instead of a retry that would fail again.
- Existing projects: copy `templates/ui/agent-chat.tsx` and `agent-chat.css`, then
  `pnpm add react-markdown@^10 remark-gfm@^4`.

## 0.2.4 — 2026-11-11

- Time budget: `createAgentHandler(agent, { maxDuration })`. Once 75% of the route's `maxDuration` has passed, the
  agent starts no more tool calls and answers with what it has, instead of being cut off by the platform. The
  generated route passes it; existing projects change `createAgentHandler(agent)` to
  `createAgentHandler(agent, { maxDuration })`. Checked with Claude (tool history plus `toolChoice: 'none'`).
- README: "Timeouts and long-running tools": idle vs total limits, the time budget, and the start-job/status-tool
  pattern for work longer than a request.

## 0.2.3 — 2026-11-11

- `limits: { maxBodyBytes, maxMessageChars }` (defaults 1 MB and 8000): oversized requests get 413 before the model
  is called.
- README: a prompt-injection section listing what is enforced structurally (permissions, signed approvals, plain-text
  UI, limits) and what app developers must do (`confirm` on every write or send tool, untrusted tool data, no secrets
  in prompts). Checked with Claude against indirect injection planted in another user's task title.
- Core prompt: a declined confirmation is acknowledged as the user's choice, not reported as a failure, and the model
  is told not to narrate its own reasoning (Claude was showing "the task is assigned to the user, so I can move it").
- `internal-ops` preset: one sentence after a single change; counts only for bulk changes.

## 0.2.2 — 2026-11-11

Found by installing dopus 0.2.1 into a fresh `create-next-app@16.4.6` project:

- Fix: the chat UI was unstyled in create-next-app's default Tailwind setup, whose Turbopack rule for `*.css` also
  catches CSS Modules. `dopus init` now writes `components/agent/agent-chat.css` (plain global CSS, every class
  prefixed `dopus-`) instead of `agent-chat.module.css`. Existing projects: copy the new `agent-chat.tsx` and
  `agent-chat.css` from `templates/ui/` (or run `dopus init --force`, which also rewrites the other generated files).
- Chat UI: closing the widget no longer discards the conversation, and the page re-renders (`router.refresh()`)
  after a tool ran, so server components show the changed data.
- Prompt templates use named default exports, so `eslint-config-next` shows no warnings.
- `dopus init --help` and `dopus infra <target> --help` print the help instead of an unknown-option error.
- `pnpm smoke` now runs against a real `create-next-app` project: ESLint with zero warnings, build with
  `cacheComponents`, and a check that the served page has the widget and its styles.

## 0.2.1 — 2026-11-11

- Fix: a `ToolError` message (including translated `redirect()` / `notFound()` errors) now reaches the client as the
  tool's `errorText` instead of a generic "Something went wrong". The chat history the client sends on the next turn
  carries it, so the model still knows why an earlier call failed. Expected `ToolError`s are no longer passed to
  `onError`, and unexpected tool errors are reported once instead of twice. Found with the first real-model run.
- Example: `pnpm example:live` runs five scenarios against the real model (costs a few cents, not in CI).

## 0.2.0 — 2026-11-10

- `dopus infra aws`: writes `open-next.config.ts` with Lambda response streaming, installs `@opennextjs/aws`, prints an
  `sst.aws.Nextjs` snippet with the API key and approval secret as SST secrets.
- `dopus infra cloudflare`: writes `open-next.config.ts` (`defineCloudflareConfig`), `wrangler.jsonc`, `.dev.vars`;
  adds `cf:preview` / `cf:deploy`; git-ignores build output and `.dev.vars`; optionally copies the API key and approval
  secret from `.env.local` into `.dev.vars` (wrangler does not read `.env.local` when `.dev.vars` exists).
- `dopus infra gcp`: sets `output: 'standalone'` (asks first), writes a multi-stage `Dockerfile` (pins the project's
  pnpm/yarn version via corepack) and a `.dockerignore` that keeps `.env*` / `.dev.vars` out of the image; prints Secret
  Manager and `gcloud run deploy --source . --timeout 3600 --set-secrets …` commands.
- `keepAlive` (default 15 s): SSE comments while the stream is idle, so CloudFront / ALB / proxies keep long tool calls open.

## 0.1.0 — 2026-11-10

First release.

- `defineTool(fn, { description, usage, input, confirm, output })` registers existing server functions as agent tools.
- `defineAgent` / `createAgentHandler`: `POST` route handler on AI SDK 7 (`streamText`, UI message stream). Tools run
  inside the request, so they inherit the caller's cookies and permissions.
- Confirm-before-write via AI SDK `toolApproval`; approvals HMAC-signed with `DOPUS_APPROVAL_SECRET`.
- Four prompt layers (core, preset, app, runtime) ordered for prompt caching; Anthropic cache breakpoint; per-locale notes.
- Error policy: only `ToolError` and translated Next.js `redirect`/`notFound`/`forbidden`/`unauthorized` reach the model.
- `dopus init`: provider (OpenAI / Anthropic / Google), masked API key → `.env.local`, prompt preset
  (general / customer-support / internal-ops), route, config, prompts and chat UI (`AgentChat`, `AgentWidget`) copied
  into the project; installs missing dependencies; idempotent; monorepo-aware package manager detection.
