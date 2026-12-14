// Step 5.4: every run of a project, newest first, one row each, like Vercel's list of deployments.

import { Alert, Box, Button, Card, Chip, CircularProgress, Container, ListItemButton, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { Link as RouterLink, useOutletContext } from 'react-router'
import { isActive, listRuns, REFRESH_MS } from '../../api/runs.ts'
import RunStatus from '../../components/RunStatus.tsx'
import { plural, timeAgo } from '../../format.ts'
import type { ProjectContext } from './ProjectPage.tsx'

export default function RunsTab() {
  const { project } = useOutletContext<ProjectContext>()
  const runs = useQuery({
    queryKey: ['runs', project.id],
    queryFn: () => listRuns(project.id),
    refetchInterval: (query) => (query.state.data?.some(isActive) ? REFRESH_MS : false), // until every run has finished
  })

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {runs.isPending && <CircularProgress />}
      {runs.isError && <Alert severity="error">Could not load the runs: {runs.error.message}</Alert>}
      {runs.data?.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>No runs yet.</Typography>
          <Button variant="contained" component={RouterLink} to={`/projects/${project.id}/runs/new`}>Start run</Button>
        </Box>
      )}

      {Boolean(runs.data?.length) && (
        <Card>
          {runs.data?.map((run, index) => (
            <ListItemButton
              key={run.id}
              component={RouterLink}
              to={`/projects/${project.id}/runs/${run.id}`}
              divider={index < runs.data.length - 1}
              sx={{ py: 2, px: 3, gap: 3 }}
            >
              <Box sx={{ width: 100, flexShrink: 0 }}><RunStatus status={run.status} /></Box>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography noWrap>{run.audience}</Typography>
                <Typography variant="body2" color="text.secondary">{plural(run.personas.length, 'persona')}</Typography>
              </Box>
              <Typography sx={{ width: 60, flexShrink: 0 }}>{run.overall !== null ? `${run.overall}/10` : '–'}</Typography>
              <Box sx={{ width: 120, flexShrink: 0 }}>
                {run.reportSaved && <Chip label="Report saved" size="small" variant="outlined" />}
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ width: 110, flexShrink: 0, textAlign: 'right' }}>
                {timeAgo(run.createdAt)}
              </Typography>
            </ListItemButton>
          ))}
        </Card>
      )}
    </Container>
  )
}
