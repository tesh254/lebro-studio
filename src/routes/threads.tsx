import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { loadThreads, recordThread, forgetThread } from '../lib/threads'
import { PageHeader } from '../components/PageHeader'

export const Route = createFileRoute('/threads')({
  component: ThreadsPage,
})

function ThreadsPage() {
  const [ids, setIds] = useState<string[]>(() => loadThreads())
  const [open, setOpen] = useState<string | undefined>()
  const [newId, setNewId] = useState('')

  function refresh() {
    setIds(loadThreads())
  }

  function add() {
    const id = newId.trim()
    if (!id) return
    recordThread(id)
    setNewId('')
    refresh()
    setOpen(id)
  }

  function remove(id: string) {
    forgetThread(id)
    if (open === id) setOpen(undefined)
    refresh()
  }

  return (
    <>
      <PageHeader
        title="Threads"
        subtitle="Durable conversations exercised in this session. The store is read by id; this list is what you've touched here."
      />

      <div className="card">
        <label>Open a thread by id</label>
        <div className="row">
          <input
            value={newId}
            onChange={(e) => setNewId(e.target.value)}
            placeholder="thread id"
            onKeyDown={(e) => {
              if (e.key === 'Enter') add()
            }}
          />
          <button onClick={add}>Open</button>
        </div>
      </div>

      {ids.length === 0 ? (
        <p className="muted">
          No threads yet. Run an agent with a thread id on the Agents page, or open one by id above.
        </p>
      ) : null}

      {ids.map((id) => (
        <div key={id}>
          <div className="list-item" style={{ cursor: 'pointer' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="id" onClick={() => setOpen(open === id ? undefined : id)} style={{ flex: 1 }}>
                {id}
              </span>
              <button className="secondary" onClick={() => remove(id)}>
                Forget
              </button>
            </div>
          </div>
          {open === id ? <ThreadMessages threadId={id} /> : null}
        </div>
      ))}
    </>
  )
}

function ThreadMessages({ threadId }: { threadId: string }) {
  const messages = useAsync(() => api.getThreadMessages(threadId), [threadId])

  if (messages.loading) return <div className="card muted">Loading messages…</div>
  if (messages.error)
    return (
      <div className="card error-text">
        Failed to load: {messages.error}
        <p className="muted">A thread only exists after a run bound to it, and the backend needs a Store.</p>
      </div>
    )

  const items = messages.data?.messages ?? []
  if (items.length === 0) return <div className="card muted">No messages in this thread.</div>

  return (
    <div className="card">
      {items.map((message, index) => (
        <div key={message.id ?? index} style={{ marginBottom: 12 }}>
          <div className="badge">{message.role}</div>
          <pre style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{message.content}</pre>
        </div>
      ))}
    </div>
  )
}
