import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { api, type Span } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { PageHeader, StatusBadge } from '../components/PageHeader'

export const Route = createFileRoute('/traces')({
  component: TracesPage,
})

function TracesPage() {
  const traces = useAsync(() => api.listTraces(), [])
  const [openId, setOpenId] = useState<string | undefined>()

  return (
    <>
      <PageHeader
        title="Traces"
        subtitle="Ordered run events: run, step, model, and tool spans, newest first."
        actions={<button className="secondary" onClick={traces.reload}>Refresh</button>}
      />

      {traces.loading ? <p className="muted">Loading traces…</p> : null}
      {traces.error ? <p className="error-text">Failed to load: {traces.error}</p> : null}
      {traces.data && traces.data.length === 0 ? (
        <p className="muted">
          No traces recorded yet. Run an agent or workflow with an observability Repository wired into
          studio.Config.Traces.
        </p>
      ) : null}

      {traces.data?.map((trace) => (
        <div key={trace.trace_id}>
          <div
            className="list-item"
            style={{ cursor: 'pointer' }}
            onClick={() => setOpenId(openId === trace.trace_id ? undefined : trace.trace_id)}
          >
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="id">{trace.name || trace.trace_id}</span>
              <span className="row" style={{ gap: 10 }}>
                <span className="muted">{trace.span_count} spans</span>
                <StatusBadge status={trace.status} />
              </span>
            </div>
            <div className="desc">{trace.trace_id}</div>
          </div>
          {openId === trace.trace_id ? <TraceDetail traceId={trace.trace_id} /> : null}
        </div>
      ))}
    </>
  )
}

function TraceDetail({ traceId }: { traceId: string }) {
  const trace = useAsync(() => api.getTrace(traceId), [traceId])

  if (trace.loading) return <div className="card muted">Loading spans…</div>
  if (trace.error) return <div className="card error-text">Failed to load spans: {trace.error}</div>
  if (!trace.data || trace.data.spans.length === 0)
    return <div className="card muted">No spans in this trace.</div>

  return (
    <div className="card" style={{ padding: 0 }}>
      {trace.data.spans.map((span) => (
        <SpanRow key={span.span_id} span={span} />
      ))}
    </div>
  )
}

function SpanRow({ span }: { span: Span }) {
  const [open, setOpen] = useState(false)
  const depth = span.parent_span_id ? 1 : 0
  return (
    <>
      <div className="span-row" onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
        <span className="kind">{span.kind}</span>
        <span className="name" style={{ paddingLeft: depth * 16 }}>
          {span.name}
          {span.status !== 'ok' ? <> · <StatusBadge status={span.status} /></> : null}
        </span>
        <span className="dur">{formatDuration(span.duration)}</span>
      </div>
      {open ? (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>
          <pre>{JSON.stringify(spanDetail(span), null, 2)}</pre>
        </div>
      ) : null}
    </>
  )
}

// spanDetail picks the fields worth reading in the expanded view — the ones that
// answer "what did this step do": ids, timing, usage, tool/model attributes,
// events, and any error.
function spanDetail(span: Span) {
  return {
    span_id: span.span_id,
    parent_span_id: span.parent_span_id,
    run_id: span.run_id,
    step_id: span.step_id,
    start: span.start,
    end: span.end,
    attributes: span.attributes,
    events: span.events,
    error: span.error,
  }
}

function formatDuration(ns?: number): string {
  if (!ns) return ''
  const ms = ns / 1e6
  if (ms < 1) return `${(ns / 1e3).toFixed(0)}µs`
  if (ms < 1000) return `${ms.toFixed(1)}ms`
  return `${(ms / 1000).toFixed(2)}s`
}
