import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { recordThread } from '../lib/threads'
import { PageHeader } from '../components/PageHeader'

export const Route = createFileRoute('/')({
  component: AgentsPage,
})

function AgentsPage() {
  const agents = useAsync(() => api.listAgents(), [])
  const [selected, setSelected] = useState<string | undefined>()

  return (
    <>
      <PageHeader
        title="Agents"
        subtitle="Run an exposed agent and inspect the ordered events it records."
        actions={<button className="secondary" onClick={agents.reload}>Refresh</button>}
      />

      {agents.loading ? <p className="muted">Loading agents…</p> : null}
      {agents.error ? <p className="error-text">Failed to load: {agents.error}</p> : null}
      {agents.data && agents.data.length === 0 ? (
        <p className="muted">No agents exposed. Pass agents to studio.Config when starting the backend.</p>
      ) : null}

      {agents.data?.map((agent) => (
        <div key={agent.id}>
          <div
            className="list-item"
            style={{ cursor: 'pointer' }}
            onClick={() => setSelected(selected === agent.id ? undefined : agent.id)}
          >
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="id">{agent.id}</span>
              <span className="muted">{agent.name}</span>
            </div>
            {agent.description ? <div className="desc">{agent.description}</div> : null}
          </div>
          {selected === agent.id ? <AgentRunner agentId={agent.id} /> : null}
        </div>
      ))}
    </>
  )
}

function AgentRunner({ agentId }: { agentId: string }) {
  const [text, setText] = useState('Hello!')
  const [threadId, setThreadId] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<unknown>()
  const [error, setError] = useState<string>()

  async function run() {
    setRunning(true)
    setError(undefined)
    setResult(undefined)
    try {
      const trimmedThread = threadId.trim()
      const response = await api.runAgent(agentId, text, trimmedThread || undefined)
      setResult(response)
      if (trimmedThread) recordThread(trimmedThread)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="card">
      <label>Message</label>
      <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      <label>Thread id (optional — binds the run to a durable thread)</label>
      <input value={threadId} onChange={(e) => setThreadId(e.target.value)} placeholder="e.g. demo" />
      <div className="row" style={{ marginTop: 12 }}>
        <button onClick={run} disabled={running}>
          {running ? 'Running…' : 'Run agent'}
        </button>
      </div>
      {error ? <p className="error-text">Run failed: {error}</p> : null}
      {result !== undefined ? (
        <>
          <label>Result</label>
          <pre>{JSON.stringify(result, null, 2)}</pre>
          <p className="muted">
            Open <strong>Traces</strong> to see this run's ordered events: the run, model, and tool spans.
          </p>
        </>
      ) : null}
    </div>
  )
}
