// Step 5.4: one project's dashboard. The header and tabs stay in place while the tab's content below
// them changes, like Vercel's project pages. Each tab is its own page, shown where <Outlet> is.

import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import { Alert, Box, Button, CircularProgress, Container, Link, Stack, Tab, Tabs, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { Outlet, Link as RouterLink, useLocation, useParams } from 'react-router'
import { getProject, type Project } from '../../api/projects.ts'

/** What every tab receives from this page (read it with useOutletContext). */
export type ProjectContext = { project: Project }

// The tabs and the address of each, after /projects/<id>/. Personas comes in step 5.5, Settings later.
const TABS = [
  { label: 'Overview', path: '' },
  { label: 'Runs', path: 'runs' },
  { label: 'Personas', path: 'personas' },
  { label: 'Settings', path: 'settings' },
]

export default function ProjectPage() {
  const { projectId = '' } = useParams()
  // retry: false, because a project that does not exist will not appear by asking again.
  const project = useQuery({ queryKey: ['projects', projectId], queryFn: () => getProject(projectId), retry: false })

  // Which tab is open: the part of the address after /projects/<id>/ ("" for Overview).
  const section = useLocation().pathname.split('/')[3] ?? ''
  const tab = TABS.some((t) => t.path === section) ? section : false

  if (project.isPending) {
    return <CircularProgress sx={{ m: 4 }} />
  }
  if (project.isError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>{project.error.message}</Alert>
        <Button variant="outlined" component={RouterLink} to="/">Back to projects</Button>
      </Container>
    )
  }

  const { id, name, url } = project.data
  return (
    <>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', pt: 4, pb: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h5" component="h1" noWrap sx={{ fontWeight: 400 }}>{name}</Typography>
              <Link href={url} target="_blank" rel="noreferrer" variant="body2" underline="hover">
                {new URL(url).host} <OpenInNewIcon sx={{ fontSize: 14, verticalAlign: 'middle' }} />
              </Link>
            </Box>
            <Button variant="contained" startIcon={<PlayArrowIcon />} component={RouterLink} to={`/projects/${id}/runs/new`}>
              Start run
            </Button>
          </Stack>
          <Tabs value={tab}>
            {TABS.map((t) => (
              <Tab key={t.path} label={t.label} value={t.path} component={RouterLink} to={`/projects/${id}/${t.path}`} />
            ))}
          </Tabs>
        </Container>
      </Box>
      <Outlet context={{ project: project.data } satisfies ProjectContext} />
    </>
  )
}
