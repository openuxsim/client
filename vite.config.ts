import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Until report-service exists, reports come straight from the agent worker's output folder, served by
// Python's built-in file server (see README.md). The dev server forwards /worker-output/... to it, so
// the page fetches reports from its own address and the browser needs no cross-site permission.
const WORKER_OUTPUT = 'http://127.0.0.1:8001'
// Step 6.5: runs and their reports come from the run orchestrator; /api/... is forwarded to it as it is.
const RUN_ORCHESTRATOR = 'http://127.0.0.1:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': RUN_ORCHESTRATOR,
      '/worker-output': {
        target: WORKER_OUTPUT,
        rewrite: (path) => path.replace(/^\/worker-output/, ''),
      },
    },
  },
})
