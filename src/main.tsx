// The app's starting point: the theme, data fetching and the address of each page.

import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import TopBar from './components/TopBar.tsx'
import LatestRunPage from './pages/LatestRunPage.tsx'
import NewProjectPage from './pages/NewProjectPage.tsx'
import NotBuiltYet from './pages/NotBuiltYet.tsx'
import NewRunPage from './pages/project/NewRunPage.tsx'
import OverviewTab from './pages/project/OverviewTab.tsx'
import PersonasTab from './pages/project/PersonasTab.tsx'
import ProjectPage from './pages/project/ProjectPage.tsx'
import RunsTab from './pages/project/RunsTab.tsx'
import ProjectsPage from './pages/ProjectsPage.tsx'
import { theme } from './theme.ts'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* the page background, text colour and font from the theme, and a clean slate */}
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <TopBar />
          <Routes>
            <Route path="/" element={<ProjectsPage />} />
            <Route path="/new" element={<NewProjectPage />} />
            {/* A project's dashboard: its header and tabs, with the open tab shown inside it. */}
            <Route path="/projects/:projectId" element={<ProjectPage />}>
              <Route index element={<OverviewTab />} />
              <Route path="runs" element={<RunsTab />} />
              <Route path="runs/new" element={<NewRunPage />} />
              <Route path="personas" element={<PersonasTab />} />
              <Route path="*" element={<NotBuiltYet />} />
            </Route>
            {/* The real latest run from the agent worker, until step 5.6 builds the report page. */}
            <Route path="/latest-run" element={<LatestRunPage />} />
            <Route path="*" element={<NotBuiltYet />} />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
)
