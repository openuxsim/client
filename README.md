# OpenUXSim client

The OpenUXSim dashboard (React + TypeScript + Vite). For now it shows the latest run report from the
agent worker (`agent-worker-service`).

## Run it

It needs two terminals.

1. In `agent-worker-service`, serve the output folder, where every run writes `report.json` and its
   step screenshots. `--bind 127.0.0.1` keeps it on this computer only.

   ```
   python -m http.server 8001 --bind 127.0.0.1 --directory output
   ```

2. Here, install once, then start the dev server and open the address it prints (http://localhost:5173):

   ```
   npm install
   npm run dev
   ```

After the agent finishes a new run, reload the page to see it.
