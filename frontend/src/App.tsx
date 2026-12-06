import {useState, useEffect} from 'react'
import type {Reading, ReadingsSummary} from './types'
import {getReadings, getSummaryReadings} from './api'
import {getSensorStatus} from './utils'
import ReadingsHero from './components/ReadingsHero'
import ReadingsChart from './components/ReadingsChart'
import ReadingsTable from './components/ReadingsTable'

function App() {

  const [latestHeroReading, setHeroReading] = useState<Reading | null>(null)
  const [latestChartReadings, setChartReadings] = useState<ReadingsSummary[]>([])
  const [latestTableReadings, setTableReadings] = useState<Reading[]>([])

  const [now, setNow] = useState(Date.now())

  const [chartRangeHours, setChartRangeHours] = useState(24)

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
    const intervalID = setInterval(() => setNow(Date.now()), 30000)

    return () => clearInterval(intervalID)
  }, [])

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

  const lastUpdatedFromFeather = latestHeroReading ? new Date(latestHeroReading.recorded_at).toLocaleString() : 'No readings yet'
  const heroStatus = latestHeroReading ? getSensorStatus(latestHeroReading.recorded_at, now) : 'offline'

  return (
    <>
      <header className="header">
        <h1>Embedded Weather Sensor Dashboard</h1>
        <p className={`status ${heroStatus}`}>Last updated: {lastUpdatedFromFeather}</p>
      </header>

      <main className="page">
        <ReadingsHero
          reading={latestHeroReading}
          status={heroStatus}/>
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