// Step 5.5: start a run in three steps: who the website is for, the personas, and a last look before starting.

import AddIcon from '@mui/icons-material/Add'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import BookmarkIcon from '@mui/icons-material/Bookmark'
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder'
import CloseIcon from '@mui/icons-material/Close'
import EditIcon from '@mui/icons-material/EditOutlined'
import {
  Alert, Box, Button, Card, Container, IconButton, Menu, MenuItem, Slider, Stack, Step, StepLabel, Stepper,
  TextField, Tooltip, Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link as RouterLink, useNavigate, useOutletContext } from 'react-router'
import { generatePersonas, listSavedPersonas, removeSavedPersona, savePersona, type Persona } from '../../api/personas.ts'
import { startRun } from '../../api/runs.ts'
import Detail from '../../components/Detail.tsx'
import PersonaCard from '../../components/PersonaCard.tsx'
import PersonaDialog from '../../components/PersonaDialog.tsx'
import type { ProjectContext } from './ProjectPage.tsx'

const STEPS = ['Audience', 'Personas', 'Start']
const MAX_PERSONAS = 8 // they visit one after another on this computer, so keep runs short for now

/** One persona in the run being set up, and the id of its saved copy if it has been saved. */
type Draft = { key: string; persona: Persona; savedId: string | null }

const toDraft = (persona: Persona, savedId: string | null = null): Draft => ({ key: crypto.randomUUID(), persona, savedId })

export default function NewRunPage() {
  const { project } = useOutletContext<ProjectContext>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(0)
  const [audience, setAudience] = useState('')
  const [audienceError, setAudienceError] = useState('')
  const [count, setCount] = useState(3)
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [editing, setEditing] = useState<Draft | null>(null) // the persona open in the edit dialog
  const [savedMenu, setSavedMenu] = useState<HTMLElement | null>(null) // where the "Add saved persona" menu hangs
  const saved = useQuery({ queryKey: ['personas', project.id], queryFn: () => listSavedPersonas(project.id) })
  const refreshSaved = () => queryClient.invalidateQueries({ queryKey: ['personas', project.id] })
  const replaceDraft = (key: string, change: Partial<Draft>) =>
    setDrafts((old) => old.map((draft) => (draft.key === key ? { ...draft, ...change } : draft)))

  const generate = useMutation({
    mutationFn: () => generatePersonas(audience, count),
    onSuccess: (personas) => {
      setDrafts(personas.map((persona) => toDraft(persona)))
      setStep(1)
    },
  })

  // Save toggles: a persona not saved yet gets saved for the project; a saved one stops being saved.
  const toggleSaved = useMutation({
    mutationFn: async (draft: Draft) => {
      if (draft.savedId) {
        await removeSavedPersona(draft.savedId)
        return null
      }
      return (await savePersona(project.id, draft.persona)).id
    },
    onSuccess: (savedId, draft) => {
      replaceDraft(draft.key, { savedId })
      void refreshSaved()
    },
  })

  // An edit changes the persona in this run, and its saved copy too if it has one.
  const saveEdit = useMutation({
    mutationFn: async ({ draft, persona }: { draft: Draft; persona: Persona }) => {
      if (draft.savedId) await savePersona(project.id, persona, draft.savedId)
    },
    onSuccess: (_, { draft, persona }) => {
      replaceDraft(draft.key, { persona })
      setEditing(null)
      void refreshSaved()
    },
  })

  const start = useMutation({
    mutationFn: () => startRun(project.id, { audience, personas: drafts.map((draft) => draft.persona) }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['runs', project.id] })
      await queryClient.invalidateQueries({ queryKey: ['projects'] }) // the project card's latest run
      navigate(`/projects/${project.id}`) // the overview shows "a run is going on now"
    },
  })

  function generateFirstPersonas() {
    if (audience.trim() === '') {
      setAudienceError('Describe who the website is for')
      return
    }
    setAudienceError('')
    generate.mutate()
  }

  // Saved personas that are not in this run yet, for the "Add saved persona" menu.
  const addable = (saved.data ?? []).filter((s) => !drafts.some((draft) => draft.savedId === s.id))
  const full = drafts.length >= MAX_PERSONAS

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h6" component="h2" sx={{ fontWeight: 400, mb: 3 }}>New run</Typography>
      <Stepper activeStep={step} sx={{ mb: 4, maxWidth: 600 }}>
        {STEPS.map((label) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
      </Stepper>

      {step === 0 && (
        <Stack spacing={4} sx={{ maxWidth: 600 }}>
          <TextField
            label="Who is the website for?"
            placeholder="Small-business owners who are new to online banking"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            error={Boolean(audienceError)}
            helperText={audienceError || 'The personas are written to be people like these.'}
            multiline
            minRows={2}
            autoFocus
          />
          <div>
            <Typography id="count-label">How many personas: {count}</Typography>
            <Slider
              aria-labelledby="count-label" value={count} min={1} max={MAX_PERSONAS} step={1} marks
              onChange={(_, value) => setCount(value)}
            />
            <Typography variant="body2" color="text.secondary">
              They visit one after another on this computer, about a minute each.
            </Typography>
          </div>
          {generate.isError && <Alert severity="error">Could not make the personas: {generate.error.message}</Alert>}
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            <Button component={RouterLink} to={`/projects/${project.id}`}>Cancel</Button>
            <Button variant="contained" loading={generate.isPending} onClick={generateFirstPersonas}>
              Make personas
            </Button>
          </Stack>
        </Stack>
      )}

      {step === 1 && (
        <Stack spacing={3}>
          <Alert severity="info">
            These are sample personas for now. Once the persona generator is connected, they will be written for
            “{audience.trim()}”.
          </Alert>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {drafts.map((draft) => (
              <PersonaCard
                key={draft.key}
                persona={draft.persona}
                actions={
                  <>
                    <Button size="small" startIcon={<EditIcon />} onClick={() => setEditing(draft)}>Edit</Button>
                    <Button
                      size="small"
                      startIcon={draft.savedId ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                      onClick={() => toggleSaved.mutate(draft)}
                    >
                      {draft.savedId ? 'Saved' : 'Save'}
                    </Button>
                    <Tooltip title="Ask the AI to change this persona: comes with the persona generator">
                      <span><Button size="small" startIcon={<AutoAwesomeIcon />} disabled>Ask AI</Button></span>
                    </Tooltip>
                    <IconButton
                      size="small" aria-label={`Remove ${draft.persona.name} from this run`} sx={{ ml: 'auto' }}
                      disabled={drafts.length === 1}
                      onClick={() => setDrafts((old) => old.filter((other) => other.key !== draft.key))}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </>
                }
              />
            ))}
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Button onClick={() => setStep(0)}>Back</Button>
            <Button variant="outlined" loading={generate.isPending} onClick={() => generate.mutate()}>
              Make new ones
            </Button>
            <Button
              variant="outlined" startIcon={<AddIcon />} disabled={addable.length === 0 || full}
              onClick={(e) => setSavedMenu(e.currentTarget)}
            >
              Add saved persona
            </Button>
            <Box sx={{ flexGrow: 1 }} />
            <Button variant="contained" onClick={() => setStep(2)}>Next</Button>
          </Stack>
          <Menu anchorEl={savedMenu} open={savedMenu !== null} onClose={() => setSavedMenu(null)}>
            {addable.map((s) => (
              <MenuItem
                key={s.id}
                onClick={() => {
                  setDrafts((old) => [...old, toDraft(s.persona, s.id)])
                  setSavedMenu(null)
                }}
              >
                {s.persona.name}, {s.persona.age}
              </MenuItem>
            ))}
          </Menu>
        </Stack>
      )}

      {step === 2 && (
        <Stack spacing={3} sx={{ maxWidth: 600 }}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Detail label="Website">{project.url}</Detail>
              <Detail label="What the personas do">{project.task ?? 'Explore everything'}</Detail>
              <Detail label="Who it is for">{audience.trim()}</Detail>
              <Detail label={`${drafts.length} personas`}>{drafts.map((draft) => draft.persona.name).join(', ')}</Detail>
            </Stack>
          </Card>
          <Alert severity="info">
            For now starting only records the run as running: nothing visits the site until the run service exists.
          </Alert>
          {start.isError && <Alert severity="error">Could not start the run: {start.error.message}</Alert>}
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            <Button onClick={() => setStep(1)}>Back</Button>
            <Button variant="contained" loading={start.isPending} onClick={() => start.mutate()}>Start run</Button>
          </Stack>
        </Stack>
      )}

      {editing && (
        <PersonaDialog
          persona={editing.persona}
          onCancel={() => setEditing(null)}
          onSave={(persona) => saveEdit.mutate({ draft: editing, persona })}
        />
      )}
    </Container>
  )
}
