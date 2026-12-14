# OpenUXSim client

The OpenUXSim dashboard: projects, their runs and reports (React + TypeScript + Vite, Material UI with
Google's dark theme).

Projects and runs are sample data kept in your browser for now (`src/api/fakeStore.ts`), until the
services that store them exist. A finished run's report is made up from its personas when you open it,
so its numbers and words are samples too. To start again from the samples, delete `openuxsim.projects` and
`openuxsim.runs` in the browser's local storage (DevTools → Application → Local storage).

## Run it

```
npm install
npm run dev
```

Then open the address it prints (http://localhost:5173).

### The latest real run

`/latest-run` shows the agent worker's latest real `report.json`, on the same report page as a run's. It needs the worker's output folder served
as well, in a second terminal in `agent-worker-service` (`--bind 127.0.0.1` keeps it on this computer):

```
python -m http.server 8001 --bind 127.0.0.1 --directory output
```

After the agent finishes a new run, reload the page to see it.
