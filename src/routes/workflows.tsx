import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { PageHeader } from '../components/PageHeader'

export const Route = createFileRoute('/workflows')({
  component: WorkflowsPage,
})

function WorkflowsPage() {
  const workflows = useAsync(() => api.listWorkflows(), [])
  const [selected, setSelected] = useState<string | undefined>()

  return (
    <>
      <PageHeader
        title="Workflows"
        subtitle="Execute a workflow with custom JSON input."
        actions={<button className="secondary" onClick={workflows.reload}>Refresh</button>}
      />

      {workflows.loading ? <p className="muted">Loading workflows…</p> : null}
      {workflows.error ? <p className="error-text">Failed to load: {workflows.error}</p> : null}
      {workflows.data && workflows.data.length === 0 ? (
        <p className="muted">No workflows exposed. Pass workflows to studio.Config when starting the backend.</p>
      ) : null}

      {workflows.data?.map((workflow) => (
        <div key={workflow.id}>
          <div
            className="list-item"
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(selected === workflow.id ? undefined : workflow.id)}
          >
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="id">{workflow.id}</span>
              <span className="muted">
                {workflow.name}
                {workflow.version ? ` · v${workflow.version}` : ''}
              </span>
            </div>
            {workflow.description ? <div className="desc">{workflow.description}</div> : null}
          </div>
          {selected === workflow.id ? (
            <WorkflowRunner workflowId={workflow.id} inputSchema={workflow.input_schema} />
          ) : null}
        </div>
      ))}
    </>
  )
}

function WorkflowRunner({ workflowId, inputSchema }: { workflowId: string; inputSchema?: unknown }) {
  const [json, setJson] = useState('{\n  \n}')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<unknown>()
  const [error, setError] = useState<string>()

  async function run() {
    setError(undefined)
    setResult(undefined)

    let input: unknown
    try {
      input = JSON.parse(json)
    } catch (err) {
      // Reject invalid JSON in the UI before a round trip, with the parser's
      // own message, so the developer fixes the input rather than reading a
      // server validation error for a syntax mistake.
      setError(`Invalid JSON: ${err instanceof Error ? err.message : String(err)}`)
      return
    }

    setRunning(true)
    try {
      setResult(await api.runWorkflow(workflowId, input))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="card">
      {inputSchema ? (
        <>
          <label>Declared input schema</label>
          <pre>{JSON.stringify(inputSchema, null, 2)}</pre>
        </>
      ) : null}
      <label>Custom JSON input</label>
      <textarea rows={8} value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} />
      <div className="row" style={{ marginTop: 12 }}>
        <button onClick={run} disabled={running}>
          {running ? 'Running…' : 'Run workflow'}
        </button>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {result !== undefined ? (
        <>
          <label>Result</label>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </>
      ) : null}
    </div>
  )
}
