import type {ReadingWithF} from '../types'
import styles from './ReadingsHero.module.css'


type ReadingsHeroProp = {
    reading: ReadingWithF | undefined
}

function ReadingsHero ({ reading }: ReadingsHeroProp) {
    return (
        <section className={styles.hero}>
          {reading ?

          <>
          <div>
            <p className={styles.temp_f}>{reading.temp_f.toFixed(1)} °F</p>
            <p className={styles.temp_c}>{reading.temp_c.toFixed(1)} °C</p>
          </div>

          <dl className={styles.stats}>
            <div>
              <dt>Humidity</dt>
              <dd>{reading.humidity_pct.toFixed(1)}%</dd>
            </div>

            <div>
              <dt>Pressure</dt>
              <dd>{reading.pressure_hpa.toFixed(1)} hPa</dd>
            </div>

            <div>
              <dt>Sensor Status</dt>
              <dd>Online</dd>
            </div>
          </dl>
          </>

          : <p>No readings yet</p>}

        </section>
    )
}

export default ReadingsHero