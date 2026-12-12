import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import os from 'node:os'

export default defineConfig(({ command }) => {
  // Dev only: lets a phone on the same Wi-Fi open the AR page from the QR code. Production uses the site's own origin.
  const lan =
    command === 'serve'
      ? Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal)?.address
      : undefined
  return {
    plugins: [
      react(),
      {
        name: 'usdz-mime',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url?.split('?')[0].endsWith('.usdz')) res.setHeader('Content-Type', 'model/vnd.usdz+zip')
            next()
          })
        },
      },
    ],
    server: { port: 5173, host: true },
    define: { __LAN_ORIGIN__: JSON.stringify(lan ? `http://${lan}:5173` : '') },
  }
})
