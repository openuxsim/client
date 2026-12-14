# OpenUXSim client

The OpenUXSim dashboard: projects, their runs and reports (React + TypeScript + Vite, Material UI with
Google's dark theme).

The projects are sample data kept in your browser for now, until the service that stores them exists.
To start again from the samples, delete `openuxsim.projects` in the browser's local storage.

## Run it

```
npm install
npm run dev
```

Then open the address it prints (http://localhost:5173).

### The latest real run

`/latest-run` shows the agent worker's latest `report.json`. It needs the worker's output folder served
as well, in a second terminal in `agent-worker-service` (`--bind 127.0.0.1` keeps it on this computer):

```
python -m http.server 8001 --bind 127.0.0.1 --directory output
```

After the agent finishes a new run, reload the page to see it.
