// Step 5.2: the home page. Every project as a card, like Vercel's project list, and a button to start a new one.

import AddIcon from '@mui/icons-material/Add'
import {
  Alert, Avatar, Box, Button, Card, CardActionArea, CircularProgress, Container, Stack, Typography,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { Link as RouterLink } from 'react-router'
import { listProjects, type Project } from '../api/projects.ts'
import { timeAgo } from '../format.ts'

// How each state of the latest run is shown: its word and the colour of its dot.
const RUN_STATUS = {
  running: { label: 'Running', color: 'primary.main' },
  done: { label: 'Done', color: 'success.main' },
  failed: { label: 'Failed', color: 'error.main' },
} as const

export default function ProjectsPage() {
  // TanStack Query fetches the projects, remembers them, and tracks loading and errors for us.
  const projects = useQuery({ queryKey: ['projects'], queryFn: listProjects })

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 400 }}>
          Projects
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/new">
          New project
        </Button>
      </Stack>

      {projects.isPending && <CircularProgress />}
      {projects.isError && <Alert severity="error">Could not load the projects: {projects.error.message}</Alert>}
      {projects.data?.length === 0 && (
        <Typography color="text.secondary">No projects yet. Start one with New project.</Typography>
      )}

      {/* As many columns as fit, each at least 300 px wide. */}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {projects.data?.map((project) => <ProjectCard key={project.id} project={project} />)}
      </Box>
    </Container>
  )
}

/** One project: its name and site, what the personas do there, and how its latest run went. */
function ProjectCard({ project }: { project: Project }) {
  const run = project.lastRun
  return (
    <Card>
      <CardActionArea component={RouterLink} to={`/projects/${project.id}`} sx={{ p: 2.5, height: '100%' }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>{project.name[0]}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 500 }}>{project.name}</Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {new URL(project.url).host}
            </Typography>
          </Box>
        </Stack>

        <Typography variant="body2" sx={{ mt: 2, minHeight: 40 }}>
          {project.task ?? 'Explore everything'}
        </Typography>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 2 }}>
          <Box
            sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: run ? RUN_STATUS[run.status].color : 'text.disabled' }}
          />
          <Typography variant="body2" color="text.secondary">
            {run
              ? [
                  RUN_STATUS[run.status].label,
                  run.overall !== null && `${run.overall}/10 overall`,
                  timeAgo(run.startedAt),
                ].filter(Boolean).join(' · ')
              : 'No runs yet'}
          </Typography>
        </Stack>
      </CardActionArea>
    </Card>
  )
}
