import {useState, useEffect} from 'react'
import type {Reading, ReadingsSummary} from './types'
import ReadingsHero from './components/ReadingsHero'
import ReadingsChart from './components/ReadingsChart'
import ReadingsTable from './components/ReadingsTable'

type ReadingsQuery = {
  bucketTimeFrame?: 'minute' | 'hour' | 'day'
  limit?: number
  since?: Date
  }

function App() {

  const [latestHeroReading, setHeroReading] = useState<Reading | null>(null)
  const [latestChartReadings, setChartReadings] = useState<ReadingsSummary[]>([])
  const [latestTableReadings, setTableReadings] = useState<Reading[]>([])

  const [chartRangeHours, setChartRangeHours] = useState(24)

  const lastUpdatedFromFeather = latestHeroReading ? new Date(latestHeroReading.recorded_at).toLocaleString() : null



  const getReadings = async ({ limit, since }: ReadingsQuery, device_id?: number): Promise<Reading[]> => {

    const params = new URLSearchParams()
      if (limit !== undefined) params.set('limit', String(limit))
      if (since !== undefined) params.set('since', since.toISOString())

    const apiResponse = await fetch(`http://127.0.0.1:8000/readings/?${params}`)
    const apiReadings: Reading[] = await apiResponse.json()
    return apiReadings
  }

  const getSummaryReadings = async ({ bucketTimeFrame='hour', since }: ReadingsQuery, device_id?: number): Promise<ReadingsSummary[]> => {
    const params = new URLSearchParams()
      if (since !== undefined) params.set('since', since.toISOString())
      if (bucketTimeFrame !== undefined) params.set('bucket_time_frame', bucketTimeFrame)

    const apiResponse = await fetch(`http://127.0.0.1:8000/readings/summary/?${params}`)
    const apiReadings: ReadingsSummary[] = await apiResponse.json()
    return apiReadings
  }

  const refreshHeroReadings = async () => {
    const readings = await getReadings({ limit: 1 })
    setHeroReading(readings[0] ?? null)
  }

  const refreshChartReadings = async () => {
    const bucketTimeFrame = chartRangeHours <= 6 ? 'minute' : 'hour'
    const readingsSummary = await getSummaryReadings({ bucketTimeFrame, since: new Date(Date.now() - chartRangeHours * 60 * 60 * 1000) })
    setChartReadings(readingsSummary)
  }

  const refreshTableReadings = async () => {
    const readings = await getReadings({ limit: 100 })
    setTableReadings(readings)
  }

  useEffect(() => {
    refreshHeroReadings()
    const intervalID = setInterval(refreshHeroReadings, 60000)

    return () => clearInterval(intervalID)
  }, [])

  useEffect(() => {
    refreshChartReadings()
    const intervalID = setInterval(refreshChartReadings, 60000)

    return () => clearInterval(intervalID)
  }, [chartRangeHours])

  useEffect(() => {
    refreshTableReadings()
    const intervalID = setInterval(refreshTableReadings, 60000)

    return () => clearInterval(intervalID)
  }, [])

  return (
    <>
      <header className="header">
        <h1>Embedded Weather Sensor Dashboard</h1>
        <p className="live">Last updated: {lastUpdatedFromFeather? lastUpdatedFromFeather : null}</p>
      </header>

      <main className="page">
        <ReadingsHero reading={latestHeroReading}/>
        <ReadingsChart 
          readingsSummaries={latestChartReadings}
          rangeHours={chartRangeHours}
          onRangeChange={setChartRangeHours}/>
        <ReadingsTable readings={latestTableReadings}/>
      </main>

      <footer>
        <p>© 2026 SH's Weather Dashboard</p>
      </footer>
    </>
  )
}

export default App
