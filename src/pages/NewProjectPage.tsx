// Step 5.3: start a new project: the website's link, a name, and what its personas should do there.

import {
  Alert, Button, Container, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Stack, TextField, Typography,
} from '@mui/material'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import { z } from 'zod'
import { createProject, NewProjectSchema, type NewProject } from '../api/projects.ts'

/** The link as typed, with https:// added if it has no http:// or https:// of its own ("example.com"). */
function withScheme(link: string): string {
  const trimmed = link.trim()
  return trimmed === '' || /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/** The name to suggest for a link: its address without "www.", e.g. "docs.python.org". */
function suggestName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return '' // not a link yet
  }
}

export default function NewProjectPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [link, setLink] = useState('')
  const [name, setName] = useState<string | null>(null) // null until you type a name of your own
  const [mode, setMode] = useState<'explore' | 'task'>('explore')
  const [task, setTask] = useState('')
  const [errors, setErrors] = useState<Partial<Record<keyof NewProject, string[]>>>({})

  const save = useMutation({
    mutationFn: createProject,
    onSuccess: async (project) => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] }) // fetch the list again, with the new project
      navigate(`/projects/${project.id}`) // open the new project, as Vercel does (step 5.4)
    },
  })

  const url = withScheme(link)
  const shownName = name ?? suggestName(url)

  // Check the form with the same rules the project store uses, and show what is wrong under each field.
  function submit(event: { preventDefault(): void }) {
    event.preventDefault() // stop the browser's own form sending, which would reload the page
    const checked = NewProjectSchema.safeParse({ url, name: shownName, task: mode === 'task' ? task : null })
    if (!checked.success) {
      setErrors(z.flattenError(checked.error).fieldErrors)
      return
    }
    setErrors({})
    save.mutate(checked.data)
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 400, mb: 1 }}>
        New project
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        A project is one website. All its runs, personas and reports stay together.
      </Typography>

      <Stack component="form" spacing={3} onSubmit={submit}>
        <TextField
          label="Website link"
          placeholder="https://example.com"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          error={Boolean(errors.url)}
          helperText={errors.url?.[0] ?? 'The page your personas start on. You can change it later.'}
          autoFocus
        />
        <TextField
          label="Project name"
          value={shownName}
          onChange={(e) => setName(e.target.value)}
          error={Boolean(errors.name)}
          helperText={errors.name?.[0]}
        />

        <FormControl>
          <FormLabel id="direction-label">What should the personas do there?</FormLabel>
          <RadioGroup
            aria-labelledby="direction-label"
            value={mode}
            onChange={(e) => setMode(e.target.value === 'task' ? 'task' : 'explore')}
          >
            <FormControlLabel value="explore" control={<Radio />} label="Explore everything" />
            <FormControlLabel value="task" control={<Radio />} label="Do a specific task" />
          </RadioGroup>
        </FormControl>
        {mode === 'task' && (
          <TextField
            label="Task"
            placeholder="Find the pricing page and pick a plan for a team of five"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            error={Boolean(errors.task)}
            helperText={errors.task?.[0] ?? 'Written as you would ask a real person to do it.'}
            multiline
            minRows={2}
          />
        )}

        {save.isError && <Alert severity="error">Could not save the project: {save.error.message}</Alert>}

        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          <Button component={RouterLink} to="/">
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={save.isPending}>
            Create project
          </Button>
        </Stack>
      </Stack>
    </Container>
  )
}
