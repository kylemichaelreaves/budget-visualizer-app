import type { RecurringSeries, RecurringSeriesDecision } from '@types'
import { httpClient } from '@api/httpClient'

/**
 * Records the user's decision about a detected series and returns the re-read row. The backend
 * takes exactly one of `dismissed` / `accepted` per request (both, or neither, is a 400).
 */
export async function updateRecurringSeries(
  id: number,
  decision: RecurringSeriesDecision,
): Promise<RecurringSeries> {
  const res = await httpClient.patch(`/recurring/${id}`, decision)
  return res.data
}
