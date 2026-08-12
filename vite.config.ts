import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import viteReact from '@vitejs/plugin-react'

// The Cloudflare plugin runs the SSR environment inside workerd so local dev
// matches the Worker runtime the app deploys to. tanstackStart wires the router
// and server entry; viteReact handles JSX and fast refresh.
export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart(),
    viteReact(),
  ],
})
