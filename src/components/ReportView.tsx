// Step 5.6: a report: what happened in one paragraph, the scores of all the personas put together,
// then each persona's own visit. Used for a run's report and for the worker's latest real visit.
// Step 6.7: the paragraph about the whole run is now written by the agent worker.

import { Box, Card, Stack, Typography } from '@mui/material'
import { combineVisits, type RunReport } from '../api/report.ts'
import { plural } from '../format.ts'
import VisitRow from './VisitRow.tsx'

/** A score to one decimal place ("6.0"), or a dash when no persona gave one. */
const score = (value: number | null) => (value === null ? '–' : value.toFixed(1))

/** One score out of 10 in the row under the summary: a label, the number, and a line on what it means. */
function Tile({ label, value, note }: { label: string; value: number | null; note: string }) {
  return (
    <Card sx={{ p: 2.5 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 500, lineHeight: 1.3, my: 0.5 }}>
        {score(value)}
        <Typography component="span" color="text.secondary" sx={{ fontSize: 15, fontWeight: 400 }}>/10</Typography>
      </Typography>
      <Typography variant="caption" color="text.secondary">{note}</Typography>
    </Card>
  )
}

export default function ReportView({ report }: { report: RunReport }) {
  const combined = combineVisits(report.visits)
  const visits = report.visits.length

  return (
    <Stack spacing={2}>
      {/* The one big number of the page, beside the paragraph that explains it. */}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '260px 1fr' } }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="text.secondary">Overall</Typography>
          <Typography sx={{ fontSize: 56, fontWeight: 400, lineHeight: 1.15 }}>
            {score(combined.overall)}
            <Typography component="span" color="text.secondary" sx={{ fontSize: 20 }}>/10</Typography>
          </Typography>
          <Typography variant="body2" color="text.secondary">average of {plural(combined.reviewed, 'persona')}</Typography>
          {/* Counts rather than scores, so they sit here instead of among the scores below. */}
          <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 2, pt: 2 }}>
            <Typography variant="body2">{combined.reachedGoal} of {visits} reached the goal</Typography>
            <Typography variant="body2">{combined.wouldReturn} of {combined.reviewed} would come back</Typography>
          </Box>
        </Card>
        <Card sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Summary</Typography>
          {report.summary !== null ? (
            <Typography>{report.summary}</Typography>
          ) : (
            <Typography color="text.secondary">
              No summary was written for this run. Each persona&apos;s own review is below.
            </Typography>
          )}
        </Card>
      </Box>

      {/* auto-fit: the five share the width; on a narrow screen they wrap, two to a row. */}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        <Tile label="Ease" value={combined.ease} note="finding the way" />
        <Tile label="Speed" value={combined.speed} note="how quick it felt" />
        <Tile label="Simplicity" value={combined.simplicity} note="no extra steps" />
        <Tile label="Looks" value={combined.looks} note="first impression" />
        <Tile label="Frustration" value={combined.frustration} note="at its worst · lower is better" />
      </Box>

      <Typography variant="subtitle2" color="text.secondary" sx={{ pt: 2 }}>
        {plural(visits, 'persona')} · open one to see their visit step by step
      </Typography>
      <Card>
        {report.visits.map((visit, index) => (
          <Box key={index} sx={{ borderTop: index > 0 ? 1 : 0, borderColor: 'divider' }}>
            <VisitRow visit={visit} />
          </Box>
        ))}
      </Card>
    </Stack>
  )
}
