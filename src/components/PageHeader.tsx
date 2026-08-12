import type { ReactNode } from 'react'

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {actions ? <div className="row">{actions}</div> : null}
    </div>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const cls = status === 'ok' ? 'ok' : status === 'error' ? 'error' : status === 'suspended' ? 'suspended' : ''
  return <span className={`badge ${cls}`}>{status || 'unset'}</span>
}
