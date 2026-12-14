// Step 5.2: the bar across the top of every page: the app's name, which leads home.
// Step 5.4: on a project's pages it also shows "/ <project> ⇅", a menu to switch project, as in Vercel.

import AddIcon from '@mui/icons-material/Add'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore'
import { AppBar, Button, Divider, ListItemIcon, Menu, MenuItem, Stack, Toolbar, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link as RouterLink, useMatch } from 'react-router'
import { listProjects } from '../api/projects.ts'

export default function TopBar() {
  // The bar sits outside the pages, so it reads the project from the address itself.
  const projectId = useMatch('/projects/:projectId/*')?.params.projectId

  return (
    // Flat and the same grey as the page, with a thin line under it, like Google's own top bars.
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}>
      <Toolbar>
        <Stack
          component={RouterLink}
          to="/"
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', color: 'text.primary', textDecoration: 'none' }}
        >
          <GroupsOutlinedIcon sx={{ color: 'primary.main' }} />
          <Typography component="span" sx={{ fontSize: 22, fontWeight: 400 }}>
            OpenUXSim
          </Typography>
        </Stack>
        {projectId && <ProjectSwitcher currentId={projectId} />}
      </Toolbar>
    </AppBar>
  )
}

/** "/ Python docs ⇅": the current project, opening a menu of every project and New project. */
function ProjectSwitcher({ currentId }: { currentId: string }) {
  const projects = useQuery({ queryKey: ['projects'], queryFn: listProjects })
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null) // where the open menu hangs from
  const close = () => setMenuAnchor(null)
  const current = projects.data?.find((project) => project.id === currentId)

  return (
    <>
      <Typography sx={{ mx: 1.5, fontSize: 22, color: 'text.disabled' }}>/</Typography>
      <Button color="inherit" endIcon={<UnfoldMoreIcon />} onClick={(event) => setMenuAnchor(event.currentTarget)}>
        {current?.name ?? '…'}
      </Button>
      <Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={close}>
        {projects.data?.map((project) => (
          <MenuItem
            key={project.id}
            selected={project.id === currentId}
            component={RouterLink}
            to={`/projects/${project.id}`}
            onClick={close}
          >
            {project.name}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem component={RouterLink} to="/new" onClick={close}>
          <ListItemIcon><AddIcon fontSize="small" /></ListItemIcon>
          New project
        </MenuItem>
      </Menu>
    </>
  )
}
