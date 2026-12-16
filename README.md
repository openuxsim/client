# OpenUXSim client

The OpenUXSim dashboard: projects, their runs and reports (React + TypeScript + Vite, Material UI with
Google's dark theme).

Runs are real: the [run orchestrator](https://github.com/openuxsim/run-orchestrator-service) keeps them
and sends each persona to the [agent worker](https://github.com/openuxsim/agent-worker-service), and a
run's report is the reports the worker wrote, with a summary paragraph written for the whole run. The
New run wizard's personas are written by the agent worker for the audience you describe. Projects and
saved personas are still sample data kept in your browser (`src/api/fakeStore.ts`), until a service stores them. To start again from the samples,
delete `openuxsim.projects` and `openuxsim.personas` in the browser's local storage (DevTools →
Application → Local storage).

## Run it

Start the run orchestrator first (see its README; it runs the agent worker, which needs its model). Then:

```
npm install
npm run dev
```

Then open the address it prints (http://localhost:5173). The dev server forwards `/api` to the run
orchestrator at http://127.0.0.1:8000 (`vite.config.ts`). Without it, the pages that show runs say that
the orchestrator answered with an error.

### The latest real run

`/latest-run` shows the agent worker's latest real `report.json`, on the same report page as a run's. It needs the worker's output folder served
as well, in a second terminal in `agent-worker-service` (`--bind 127.0.0.1` keeps it on this computer):

```
python -m http.server 8001 --bind 127.0.0.1 --directory output
```

After the agent finishes a new run, reload the page to see it.
