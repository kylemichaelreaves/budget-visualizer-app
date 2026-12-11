import { useMutation, useQueryClient } from '@tanstack/solid-query'
import { mutationKeys, queryKeys } from '@api/queryKeys'
import { invalidateAfterMemoMutation } from '@api/queryInvalidation'
import { updateRecurringSeries } from '@api/recurring/updateRecurringSeries'
import type { RecurringSeriesDecision } from '@types'

export interface RecurringSeriesDecisionInput {
  id: number
  decision: RecurringSeriesDecision
}

/**
 * Records a dismiss or accept decision on a detected series (PATCH `/recurring/{id}`).
 *
 * Accepting also marks every memo behind the series recurring on the server, so it stales the
 * memo-derived views as well as the recurring list. `invalidateAfterMemoMutation` covers both.
 * Dismissing touches only the series. Invalidation is not awaited: the card's buttons read
 * `isPending`, and holding them through a refetch gains nothing.
 */
export default function mutateRecurringSeries() {
  const queryClient = useQueryClient()
  return useMutation(() => ({
    mutationKey: mutationKeys.updateRecurringSeries,
    mutationFn: ({ id, decision }: RecurringSeriesDecisionInput) => updateRecurringSeries(id, decision),
    onSuccess: (_row, { decision }) => {
      void ('accepted' in decision
        ? invalidateAfterMemoMutation(queryClient)
        : queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all }))
    },
  }))
}
