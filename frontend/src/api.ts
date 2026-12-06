import type {Reading, ReadingsSummary} from './types'

const API_URL = import.meta.env.VITE_API_URL

type ReadingsQuery = {
  bucketTimeFrame?: 'minute' | 'hour' | 'day'
  limit?: number
  since?: Date
}

export const getReadings = async ({ limit, since }: ReadingsQuery, device_id?: number): Promise<Reading[]> => {
  const params = new URLSearchParams()
  if (device_id !== undefined) params.set('device_id', String(device_id))
  if (limit !== undefined) params.set('limit', String(limit))
  if (since !== undefined) params.set('since', since.toISOString())

  const apiResponse = await fetch(`${API_URL}/readings/?${params}`)
  const apiReadings: Reading[] = await apiResponse.json()
  return apiReadings
}

export const getSummaryReadings = async ({ bucketTimeFrame = 'hour', since }: ReadingsQuery, device_id?: number): Promise<ReadingsSummary[]> => {
  const params = new URLSearchParams()
  if (device_id !== undefined) params.set('device_id', String(device_id))
  if (since !== undefined) params.set('since', since.toISOString())
  params.set('bucket_time_frame', bucketTimeFrame)

  const apiResponse = await fetch(`${API_URL}/readings/summary/?${params}`)
  const apiReadings: ReadingsSummary[] = await apiResponse.json()
  return apiReadings
}