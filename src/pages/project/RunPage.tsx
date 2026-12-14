// Step 5.6: one run. A finished run shows its report, which you can save or delete; a run going on
// now, or one that failed, shows who is in it. The project's tabs stay above it, with Runs open.
// Step 6.5: the run is real, so the page asks again every few seconds until it has finished.

import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import BookmarkIcon from '@mui/icons-material/Bookmark'
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder'
import DeleteIcon from '@mui/icons-material/DeleteOutlineOutlined'
import {
  Alert, Box, Button, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Stack, Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link as RouterLink, useNavigate, useOutletContext, useParams } from 'react-router'
import { getRunReport } from '../../api/report.ts'
import { deleteRun, getRun, isActive, REFRESH_MS, setReportSaved, type Run } from '../../api/runs.ts'
import PersonaCard from '../../components/PersonaCard.tsx'
import ReportView from '../../components/ReportView.tsx'
import RunStatus from '../../components/RunStatus.tsx'
import { plural, timeAgo } from '../../format.ts'
import type { ProjectContext } from './ProjectPage.tsx'

export default function RunPage() {
  const { project } = useOutletContext<ProjectContext>()
  const { runId = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const runsPage = `/projects/${project.id}/runs`

  // The key starts with ['runs', project.id], so refreshing the project's runs refreshes this one too.
  const run = useQuery({
    queryKey: ['runs', project.id, runId],
    queryFn: () => getRun(project.id, runId),
    retry: false,
    refetchInterval: (query) => (query.state.data && isActive(query.state.data) ? REFRESH_MS : false),
  })
  // Only a finished run has a report, so wait to ask for it until the run says it is done.
  const report = useQuery({
    queryKey: ['reports', runId],
    queryFn: () => getRunReport(project.id, runId),
    enabled: run.data?.status === 'done',
  })

  const save = useMutation({
    mutationFn: (saved: boolean) => setReportSaved(runId, saved),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['runs', project.id] }),
  })
  const remove = useMutation({
    mutationFn: () => deleteRun(runId),
    onSuccess: async () => {
      navigate(runsPage)
      // exact: only the list. This page's own query is left alone, or it would look for the deleted run.
      await queryClient.invalidateQueries({ queryKey: ['runs', project.id], exact: true })
      await queryClient.invalidateQueries({ queryKey: ['projects'] }) // the project card's latest run
    },
  })

  if (run.isPending) return <CircularProgress sx={{ m: 4 }} />

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Button component={RouterLink} to={runsPage} startIcon={<ArrowBackIcon />} sx={{ mb: 2, ml: -1 }}>All runs</Button>
      {run.isError && <Alert severity="error">{run.error.message}</Alert>}

      {run.data && (
        <>
          <Header run={run.data} onSave={(saved) => save.mutate(saved)} onDelete={() => setConfirmingDelete(true)} />

          {isActive(run.data) && (
            <Alert severity="info" icon={<CircularProgress size={20} />} sx={{ mb: 3, alignItems: 'center' }}>
              {run.data.status === 'queued'
                ? 'This run is waiting for its turn, as runs go one at a time. '
                : 'This run is going on now. '}
              Its report appears here when every persona has finished.
            </Alert>
          )}
          {run.data.status === 'failed' && (
            <Alert severity="error" sx={{ mb: 3 }}>
              No persona finished their visit, so this run has no report. Each visit's worker.log, in the run
              orchestrator's data/runs/{run.data.id} folder, says what went wrong.
            </Alert>
          )}
          {run.data.status !== 'done' && <PersonaGrid run={run.data} />}

          {report.isPending && report.fetchStatus !== 'idle' && <CircularProgress />}
          {report.isError && <Alert severity="error">Could not load the report: {report.error.message}</Alert>}
          {report.data && <ReportView report={report.data} />}
        </>
      )}

      <Dialog open={confirmingDelete} onClose={() => setConfirmingDelete(false)}>
        <DialogTitle>Delete this run?</DialogTitle>
        <DialogContent>
          <DialogContentText>The run and its report are deleted for good, even if the report was saved.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmingDelete(false)}>Cancel</Button>
          <Button color="error" disabled={remove.isPending} onClick={() => remove.mutate()}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

/** Who the run was for, how it stands, and the buttons for its report. */
function Header({ run, onSave, onDelete }: { run: Run; onSave: (saved: boolean) => void; onDelete: () => void }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 3 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 400 }}>{run.audience}</Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.5 }}>
          <RunStatus status={run.status} />
          <Typography variant="body2" color="text.secondary">
            · {plural(run.personas.length, 'persona')} · started {timeAgo(run.createdAt)}
          </Typography>
        </Stack>
      </Box>
      {/* A run going on now has no report yet, and stopping one comes later. */}
      {run.status !== 'running' && (
        <Stack direction="row" spacing={1}>
          {run.status === 'done' && (
            <Button
              variant="outlined"
              startIcon={run.reportSaved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
              onClick={() => onSave(!run.reportSaved)}
            >
              {run.reportSaved ? 'Saved' : 'Save report'}
            </Button>
          )}
          <Button variant="outlined" color="inherit" startIcon={<DeleteIcon />} onClick={onDelete}>Delete</Button>
        </Stack>
      )}
    </Stack>
  )
}

/** The personas taking part, while there is no report to show them in. */
function PersonaGrid({ run }: { run: Run }) {
  return (
    <>
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Personas in this run</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {run.personas.map((persona) => <PersonaCard key={persona.name} persona={persona} />)}
      </Box>
    </>
  )
}
