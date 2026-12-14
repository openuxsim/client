// Step 5.2: the bar across the top of every page. For now just the app's name, which leads home;
// in step 5.4 the project switcher ("OpenUXSim / Python docs ▾") joins it, as in Vercel.

import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import { AppBar, Stack, Toolbar, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'

export default function TopBar() {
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
      </Toolbar>
    </AppBar>
  )
}
