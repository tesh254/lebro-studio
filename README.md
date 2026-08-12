# lebro studio

A local, Studio-style developer UI for the [lebro](https://github.com/tesh254/lebro)
Go agent framework — the frontend counterpart to lebro's optional `studio`
package. It gives Go developers the feel of a modern agent studio: run agents,
execute workflows with custom JSON input, browse durable threads, and inspect a
run's ordered events (run, step, model, and tool spans) — without writing
one-off debugging programs.

It is a [TanStack Start](https://tanstack.com/start) (React) application built to
deploy on Cloudflare Workers.

## How it connects to lebro

The UI is a client of the lebro `studio` backend. That backend mounts lebro's
`httpapi` under `/api` and adds read-only trace routes under `/api/studio`. In a
Go program:

```go
studioServer, _ := studio.New(studio.Config{
    Agents:    []*lebro.Agent{agent},
    Workflows: []*lebro.LinearWorkflow{workflow},
    Store:     store,
    Traces:    repository, // an obsv.MemoryRepository, say
})
_ = studio.Start(ctx, "127.0.0.1:4111", studio.Config{ /* ... */ })
```

The UI reads its API base from `VITE_LEBRO_STUDIO_API` (build time) and defaults
to the same origin it is served from, so a lebro process that embeds this app's
build output in `studio/dist` and serves it needs no configuration.

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:4111
```

Point the UI at a running lebro studio backend:

```sh
VITE_LEBRO_STUDIO_API=http://127.0.0.1:4111 pnpm dev
```

## Build

```sh
pnpm build
```

The build output can be embedded into lebro's `studio/dist` to be served
directly by a Go process, or deployed to Cloudflare Workers.

## Deploy to Cloudflare Workers

```sh
pnpm deploy      # wrangler deploy
```

Set the backend origin per environment in `wrangler.jsonc` (`vars.LEBRO_STUDIO_API`)
or as a build-time `VITE_LEBRO_STUDIO_API`.

## Pages

- **Agents** — list exposed agents, run one with a message and an optional thread id.
- **Workflows** — list exposed workflows and run one with a custom JSON input editor.
- **Threads** — view a durable conversation's messages by id. The list is what
  this session has exercised, because the lebro store is read by id (a
  `ListThreads` route is a planned follow-up).
- **Traces** — list recorded runs newest-first and expand one to read its ordered
  span timeline.
