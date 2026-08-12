/// <reference types="vite/client" />
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  Link,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'lebro studio' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <div className="app">
        <nav className="sidebar">
          <div className="brand">
            lebro<span>·</span>studio
          </div>
          <NavLink to="/" label="Agents" />
          <NavLink to="/workflows" label="Workflows" />
          <NavLink to="/threads" label="Threads" />
          <NavLink to="/traces" label="Traces" />
        </nav>
        <main className="main">
          <Outlet />
        </main>
      </div>
    </RootDocument>
  )
}

function NavLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="nav-link"
      activeProps={{ className: 'nav-link active' }}
      activeOptions={{ exact: to === '/' }}
    >
      {label}
    </Link>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
