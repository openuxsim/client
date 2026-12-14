// Step 5.5: the personas this project keeps, to use again in later runs. Save them while setting up a run.

import DeleteIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import { Alert, Box, Button, CircularProgress, Container, Typography } from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { listSavedPersonas, removeSavedPersona, savePersona, type Persona, type SavedPersona } from '../../api/personas.ts'
import PersonaCard from '../../components/PersonaCard.tsx'
import PersonaDialog from '../../components/PersonaDialog.tsx'
import type { ProjectContext } from './ProjectPage.tsx'

export default function PersonasTab() {
  const { project } = useOutletContext<ProjectContext>()
  const queryClient = useQueryClient()
  const saved = useQuery({ queryKey: ['personas', project.id], queryFn: () => listSavedPersonas(project.id) })
  const [editing, setEditing] = useState<SavedPersona | null>(null)
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['personas', project.id] })

  const remove = useMutation({ mutationFn: removeSavedPersona, onSuccess: refresh })
  const update = useMutation({
    mutationFn: ({ id, persona }: { id: string; persona: Persona }) => savePersona(project.id, persona, id),
    onSuccess: async () => {
      await refresh()
      setEditing(null)
    },
  })

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {saved.isPending && <CircularProgress />}
      {saved.isError && <Alert severity="error">Could not load the personas: {saved.error.message}</Alert>}
      {saved.data?.length === 0 && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
          No saved personas yet. When you set up a run, save the personas you like and they appear here.
        </Typography>
      )}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {saved.data?.map((s) => (
          <PersonaCard
            key={s.id}
            persona={s.persona}
            actions={
              <>
                <Button size="small" startIcon={<EditIcon />} onClick={() => setEditing(s)}>Edit</Button>
                <Button size="small" startIcon={<DeleteIcon />} onClick={() => remove.mutate(s.id)}>Remove</Button>
              </>
            }
          />
        ))}
      </Box>
      {editing && (
        <PersonaDialog
          persona={editing.persona}
          onCancel={() => setEditing(null)}
          onSave={(persona) => update.mutate({ id: editing.id, persona })}
        />
      )}
    </Container>
  )
}
