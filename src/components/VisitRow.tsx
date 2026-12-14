// Step 5.6: one persona's visit in a report: a row with who they are, how it ended and their score,
// which opens to show their own words, their scores and every step they took.

import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {
  Accordion, AccordionDetails, AccordionSummary, Avatar, Box, Link, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, Typography,
} from '@mui/material'
import type { Visit } from '../api/report.ts'
import { capitalize, plural } from '../format.ts'
import Detail from './Detail.tsx'
import { StatusLabel } from './RunStatus.tsx'

// How a visit ended. The keys are the worker's `result.status` values.
const ENDINGS: Record<Visit['result']['status'], { label: string; color: string }> = {
  done: { label: 'Reached the goal', color: 'success.main' },
  step_limit: { label: 'Ran out of steps', color: 'warning.main' },
  stuck: { label: 'Got stuck', color: 'warning.main' },
  give_up: { label: 'Gave up', color: 'error.main' },
  frustrated: { label: 'Left, too frustrated', color: 'error.main' },
}

export default function VisitRow({ visit }: { visit: Visit }) {
  const { persona, review, first_impression: impression, measured } = visit
  return (
    // No shadow and no line above it: the list it sits in draws the lines between rows.
    <Accordion disableGutters elevation={0} square sx={{ bgcolor: 'transparent', '&::before': { display: 'none' } }}>
      {/* minWidth 0 lets the row shrink to the card, so a long background is cut short with "…" instead. */}
      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 3, '& .MuiAccordionSummary-content': { minWidth: 0 } }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexGrow: 1, minWidth: 0, mr: 2, py: 0.5 }}>
          <Avatar sx={{ bgcolor: 'divider', color: 'text.primary' }}>{persona?.name.charAt(0) ?? '–'}</Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 500 }}>{persona ? `${persona.name}, ${persona.age}` : 'No persona'}</Typography>
            <Typography variant="body2" color="text.secondary" noWrap>{persona?.background ?? 'The plain agent'}</Typography>
          </Box>
          <Box sx={{ width: 170, flexShrink: 0, display: { xs: 'none', sm: 'block' } }}>
            <StatusLabel {...ENDINGS[visit.result.status]} />
          </Box>
          <Typography sx={{ width: 48, flexShrink: 0, textAlign: 'right' }}>{review ? `${review.overall}/10` : '–'}</Typography>
        </Stack>
      </AccordionSummary>

      <AccordionDetails sx={{ px: 3, pb: 3 }}>
        {review && (
          // Their own words come first, set off like a quote.
          <Typography sx={{ borderLeft: 3, borderColor: 'divider', pl: 2, mb: 3 }}>{review.summary}</Typography>
        )}
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, mb: 3 }}>
          <Detail label="How it ended">
            {ENDINGS[visit.result.status].label}, on{' '}
            <Link href={visit.result.final_url} target="_blank" rel="noreferrer">{visit.result.final_url}</Link>
          </Detail>
          {review && <Detail label="Biggest problem">{capitalize(review.biggest_problem)}</Detail>}
          {impression && <Detail label={`First impression · looks ${impression.overall}/10`}>{impression.reaction}</Detail>}
          {review && (
            <Detail label="Their scores">
              Ease {review.ease}/10 · speed {review.speed}/10 · simplicity {review.simplicity}/10 ·{' '}
              {review.would_return ? 'would come back' : 'would not come back'}
            </Detail>
          )}
          <Detail label="Measured">
            {plural(measured.steps, 'step')} · {measured.waiting_seconds} s waiting for pages · went back{' '}
            {plural(measured.went_back, 'time')} · {plural(measured.changed_nothing, 'action')} changed nothing
          </Detail>
        </Box>

        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Steps</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 40 }}>#</TableCell>
              <TableCell>What they did</TableCell>
              <TableCell align="right" sx={{ width: 110 }}>Frustration</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visit.steps.map((step) => (
              <TableRow key={step.step}>
                <TableCell sx={{ color: 'text.secondary' }}>{step.step}</TableCell>
                <TableCell sx={{ overflowWrap: 'anywhere' }}>
                  {step.action}
                  {step.outcome && <Typography component="span" variant="body2" color="text.secondary"> → {step.outcome}</Typography>}
                </TableCell>
                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{step.frustration}/10</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AccordionDetails>
    </Accordion>
  )
}
