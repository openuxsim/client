// Step 5.1: the agent worker's latest real visit, its output/report.json. Since step 5.6 it is shown on
// the same report as a run's, as a run of one persona, so the report is also checked against real data.
// It goes when runs are real, as every report will come from the worker then.

import { Alert, CircularProgress, Container, Link, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { loadLatestVisit } from '../api/report.ts'
import ReportView from '../components/ReportView.tsx'
import { timeAgo } from '../format.ts'

export default function LatestRunPage() {
  // retry: false, because a missing file server will not appear by asking again.
  const visit = useQuery({ queryKey: ['latest-visit'], queryFn: loadLatestVisit, retry: false })

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 400 }}>Latest real run</Typography>
      {visit.isPending && <CircularProgress sx={{ mt: 3 }} />}
      {visit.isError && <Alert severity="error" sx={{ mt: 3, whiteSpace: 'pre-wrap' }}>{visit.error.message}</Alert>}
      {visit.data && (
        <>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {visit.data.goal}, on <Link href={visit.data.url} target="_blank" rel="noreferrer">{visit.data.url}</Link>
            {' '}· {visit.data.model} · {visit.data.run_seconds} s · finished {timeAgo(visit.data.finished_at)}
          </Typography>
          <ReportView
            report={{
              runId: 'latest',
              summary: visit.data.review?.summary ?? 'No review: the agent ran without a persona.',
              visits: [visit.data],
            }}
          />
        </>
      )}
    </Container>
  )
}
