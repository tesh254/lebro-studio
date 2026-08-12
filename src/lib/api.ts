// api is the typed client for the lebro `studio` backend. The backend mounts
// httpapi under /api and adds Studio's own trace routes under /api/studio; this
// module mirrors that surface so the pages never build URLs by hand.
//
// The base URL defaults to the same origin the UI is served from, so a lebro
// process that embeds the built bundle (studio/dist) and serves it needs no
// configuration. When the UI runs standalone (its own dev server or a Worker),
// set the base with setApiBase or the VITE_LEBRO_STUDIO_API env var.

let apiBase = normalizeBase(
  (import.meta.env.VITE_LEBRO_STUDIO_API as string | undefined) ?? '',
)

function normalizeBase(base: string): string {
  return base.replace(/\/+$/, '')
}

export function setApiBase(base: string): void {
  apiBase = normalizeBase(base)
}

export function getApiBase(): string {
  return apiBase
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  const text = await response.text()
  if (!response.ok) {
    throw new ApiError(response.status, text)
  }
  return text ? (JSON.parse(text) as T) : (undefined as T)
}

export class ApiError extends Error {
  status: number
  constructor(status: number, body: string) {
    super(`request failed with ${status}: ${body}`)
    this.status = status
    this.body = body
  }
  body: string
}

// --- Response shapes, matching the Go studio/httpapi contracts. ---

export interface AgentSummary {
  id: string
  name?: string
  description?: string
}

export interface WorkflowSummary {
  id: string
  name?: string
  description?: string
  version?: string
  input_schema?: unknown
}

export interface RunResponse {
  output?: unknown
  messages?: Array<{ role: string; content: string }>
  [key: string]: unknown
}

export interface WorkflowRunResponse {
  output?: unknown
  [key: string]: unknown
}

export interface TraceSummary {
  trace_id: string
  name: string
  status: string
  span_count: number
  start?: string
}

export interface Span {
  trace_id: string
  span_id: string
  parent_span_id?: string
  kind: string
  name: string
  run_id?: string
  step_id?: string
  step?: number
  start: string
  end?: string
  duration?: number
  status: string
  attributes?: Record<string, string>
  events?: Array<{ name: string; timestamp: string; attributes?: Record<string, string> }>
  error?: string
}

export interface TraceResponse {
  trace_id: string
  spans: Span[]
}

export interface Message {
  id?: string
  role: string
  content: string
  created_at?: string
}

export interface MessageListResponse {
  messages: Message[]
  next_cursor?: string
}

export const api = {
  listAgents: () =>
    request<{ agents: AgentSummary[] }>('/api/agents').then((r) => r.agents ?? []),

  runAgent: (id: string, text: string, threadId?: string) =>
    request<RunResponse>(
      `/api/agents/${encodeURIComponent(id)}/runs${threadId ? `?thread_id=${encodeURIComponent(threadId)}` : ''}`,
      { method: 'POST', body: JSON.stringify({ messages: [{ content: text }] }) },
    ),

  listWorkflows: () =>
    request<{ workflows: WorkflowSummary[] }>('/api/workflows').then((r) => r.workflows ?? []),

  runWorkflow: (id: string, input: unknown) =>
    request<WorkflowRunResponse>(`/api/workflows/${encodeURIComponent(id)}/runs`, {
      method: 'POST',
      body: JSON.stringify({ input }),
    }),

  listTraces: () =>
    request<{ traces: TraceSummary[] }>('/api/studio/traces').then((r) => r.traces ?? []),

  getTrace: (id: string) =>
    request<TraceResponse>(`/api/studio/traces/${encodeURIComponent(id)}`),

  getThreadMessages: (id: string) =>
    request<MessageListResponse>(`/api/threads/${encodeURIComponent(id)}/messages`),
}
