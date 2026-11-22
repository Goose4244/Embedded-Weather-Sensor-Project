import {useState, useEffect} from 'react'
import type {Reading, ReadingWithF} from './types'
import {toFahrenheit} from './utils'
import ReadingsHero from './components/ReadingsHero'
import ReadingsChart from './components/ReadingsChart'
import ReadingsTable from './components/ReadingsTable'

function App() {

  const [latestReadings, setLatestReadings] = useState<ReadingWithF[]>([])

  const loadLatestReading = async () => {
    const apiResponse = await fetch('http://127.0.0.1:8000/readings/?limit=50')
    const apiReadings: Reading[] = await apiResponse.json()
    const readingsWithF = apiReadings.map(reading => ({ ...reading, temp_f: toFahrenheit(reading.temp_c) }))
    return readingsWithF
  }

  const refreshLatestReadings = async () => {
    const readingsWithF = await loadLatestReading()
    setLatestReadings(readingsWithF)
  }



  useEffect(() => {
    refreshLatestReadings()
    const intervalID = setInterval(refreshLatestReadings, 5000)

    return () => clearInterval(intervalID)
  }, [])

  const latestReading = latestReadings[0]

  return (
    <>
      <header className="header">
        <h1>Embedded Weather Sensor Dashboard</h1>
        <p className="live">Last updated: {new Date().toLocaleString()}</p>
      </header>

      <main className="page">
        <ReadingsHero reading={latestReading}/>
        <ReadingsChart readings={latestReadings}/>
        <ReadingsTable readings={latestReadings}/>
      </main>

      <footer>
        <p>© 2026 SH's Weather Dashboard</p>
      </footer>
    </>
  )
}

export default App
