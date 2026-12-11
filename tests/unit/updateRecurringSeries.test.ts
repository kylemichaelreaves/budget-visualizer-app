import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@api/httpClient', () => ({
  httpClient: { patch: vi.fn() },
}))

import { httpClient } from '@api/httpClient'
import { updateRecurringSeries } from '@api/recurring/updateRecurringSeries'

const patch = vi.mocked(httpClient.patch)

describe('updateRecurringSeries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('PATCHes /recurring/{id} with { dismissed: true } and returns the updated row', async () => {
    const row = { id: 7, dismissedAt: '2026-10-18T12:00:00.000Z' }
    patch.mockResolvedValue({ data: row })
    await expect(updateRecurringSeries(7, { dismissed: true })).resolves.toBe(row)
    expect(patch).toHaveBeenCalledWith('/recurring/7', { dismissed: true })
  })

  it('sends dismissed: false to restore a series', async () => {
    patch.mockResolvedValue({ data: { id: 7, dismissedAt: null } })
    await updateRecurringSeries(7, { dismissed: false })
    expect(patch).toHaveBeenCalledWith('/recurring/7', { dismissed: false })
  })

  it('sends { accepted: true } alone to accept a series', async () => {
    const row = { id: 9, acceptedAt: '2026-10-18T12:00:00.000Z' }
    patch.mockResolvedValue({ data: row })
    await expect(updateRecurringSeries(9, { accepted: true })).resolves.toBe(row)
    // Exactly one decision per request: the backend 400s on both, or neither.
    expect(patch).toHaveBeenCalledWith('/recurring/9', { accepted: true })
  })

  it('rethrows the original error when the request fails', async () => {
    const err = new Error('boom')
    patch.mockRejectedValue(err)
    await expect(updateRecurringSeries(3, { dismissed: true })).rejects.toBe(err)
  })
})
