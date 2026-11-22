import {useState} from 'react'
import {ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid} from 'recharts'
import type {ReadingWithF} from '../types'
import styles from './ReadingsChart.module.css'

type ReadingsChartProps = {
    readings: ReadingWithF[]
}

function ReadingsChart({ readings }: ReadingsChartProps) {

    const [chartDataKey, setChartDataKey] = useState<'temp_f' | 'temp_c' | 'humidity_pct' | 'pressure_hpa'>("temp_f")

    const chartLabels = {
        temp_f: { name: 'Temperature (°F)', unit: null },
        temp_c: { name: 'Temperature (°C)', unit: null },
        humidity_pct: { name: 'Humidity', unit: '%' },
        pressure_hpa: { name: 'Pressure', unit: ' hPa' },
    }
    
    const oldToNewReadings = readings.toReversed()

    return (
            <section className={`card ${styles.chart}`}>
              <div className={styles.top}>
                <div>
                  <h2>{chartLabels[chartDataKey].name} Chart</h2>
                </div>
                <div className={styles.range}>
                  <button type="button" onClick={() => setChartDataKey("temp_f")} aria-pressed={chartDataKey === 'temp_f'}>Temperature (°F)</button>
                  <button type="button" onClick={() => setChartDataKey("temp_c")} aria-pressed={chartDataKey === 'temp_c'}>Temperature (°C)</button>
                  <button type="button" onClick={() => setChartDataKey("humidity_pct")} aria-pressed={chartDataKey === 'humidity_pct'}>Humidity</button>
                  <button type="button" onClick={() => setChartDataKey("pressure_hpa")} aria-pressed={chartDataKey === 'pressure_hpa'}>Pressure</button>
                </div>
              </div>
    
              <div className={styles.chartBox}>
                {readings.length === 0 ? <p>No readings yet</p>
                : <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={oldToNewReadings}>
                    <CartesianGrid strokeDasharray="1 1"/>
                    <XAxis dataKey="recorded_at" tickFormatter={(time) => new Date(time).toLocaleTimeString()}/>
                    <YAxis domain={['auto', 'auto']} unit={chartLabels[chartDataKey].unit ? chartLabels[chartDataKey].unit : undefined} />
                    <Tooltip/>
                    <Line type="monotone" dataKey={chartDataKey} name={chartLabels[chartDataKey].name} stroke="#8884d8" dot={false} />
                  </LineChart>
                </ResponsiveContainer>}   
              </div>
            </section>
    )
}

export default ReadingsChart