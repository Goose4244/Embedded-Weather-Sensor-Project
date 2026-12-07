import {useState} from 'react'
import {ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid} from 'recharts'
import type {ReadingsSummary} from '../types'
import styles from './ReadingsChart.module.css'

type ReadingsChartProps = {
    readingsSummaries: ReadingsSummary[]
    rangeHours: number
    onRangeChange: (hours: number) => void
}

const rangeOptions = [
  { label: 'Hour', hours: 1 },
  { label: '6 Hours', hours: 6 },
  { label: '24 Hours', hours: 24 },
  { label: '7 Days', hours: 168 },
  { label: '30 Days', hours: 720 }
]

function ReadingsChart({ readingsSummaries, rangeHours, onRangeChange }: ReadingsChartProps) {

    const selectedIndex = rangeOptions.findIndex(option => option.hours === rangeHours)

    const [chartDataKey, setChartDataKey] = useState<'temp_f' | 'temp_c' | 'humidity_pct' | 'pressure_hpa'>("temp_f")

    const chartLabels = {
        temp_f: { name: 'Temperature (°F)', unit: null },
        temp_c: { name: 'Temperature (°C)', unit: null },
        humidity_pct: { name: 'Humidity', unit: '%' },
        pressure_hpa: { name: 'Pressure', unit: ' hPa' },
    }

    const formatXAxisForTimeRange = (timestamp: string) => {
      const date = new Date(timestamp)

      if (rangeHours <= 6) {
          return date.toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit'
          })
      }

      if (rangeHours <= 24) {
          return date.toLocaleTimeString([], {
              hour: 'numeric'
          })
      }

      return date.toLocaleDateString([], {
          month: 'short',
          day: 'numeric'
      })
    }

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
                {readingsSummaries.length === 0 ? <p>No readings yet</p>
                : <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={readingsSummaries} margin={{ top: 10, right: 16, bottom: 4, left: 4 }}>
                    <CartesianGrid strokeDasharray="1 1" stroke="var(--border)"/>
                    <XAxis
                      dataKey="bucket_start"
                      tickFormatter={formatXAxisForTimeRange}
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      stroke="var(--border)"
                      tickMargin={8}
                      minTickGap={32}
                      padding={{ left: 8, right: 8 }}
                    />
                    <YAxis
                      domain={['auto', 'auto']}
                      unit={chartLabels[chartDataKey].unit ?? undefined}
                      tickFormatter={(value: number) => value.toFixed(1)}
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      stroke="var(--border)"
                      width={72}
                    />
                    <Tooltip
                      contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
                      labelStyle={{ color: 'var(--text-muted)' }}
                      labelFormatter={(label) => {
                          if (typeof label !== 'string' && typeof label !== 'number') {
                              return ''
                          }

                          return new Date(label).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit'
                          })
                      }}
                    />
                    <Line type="monotone" dataKey={chartDataKey} name={chartLabels[chartDataKey].name} stroke="var(--accent)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>}
              </div>

              <div className={styles.dateSelector}>
                <p>Time Range: Last {rangeOptions[selectedIndex]?.label}</p>

                  <input
                    type="range"
                    min={0}
                    max={rangeOptions.length - 1}
                    value={selectedIndex}
                    step={1}
                    onChange={(e) => {
                      const rangeOptionsIndex = Number(e.target.value)
                      onRangeChange(rangeOptions[rangeOptionsIndex].hours)
                    }}
                  />

                   <div className={styles.sliderLabels}>
                    {rangeOptions.map(option => (
                      <span key={option.hours}>
                        {option.label}
                      </span>
                    ))}
                  </div>
              </div>
            </section>
    )
}

export default ReadingsChart