# Embedded Weather Sensor Dashboard

An end-to-end IoT project: an **ESP32-S2 microcontroller** reads temperature, humidity and pressure from a BME280 sensor and sends them over Wi-Fi to a **FastAPI** backend, which stores them in **PostgreSQL**. A **React + TypeScript** dashboard shows the latest conditions, a historical chart from the last hour to the last 30 days, and the sensor's live status.

![Dashboard in light mode](docs/screenshots/dashboard-light.png)

<p align="center">
  <img src="docs/screenshots/dashboard-dark.png" alt="Dashboard in dark mode" width="49%">
  <img src="docs/screenshots/dashboard-mobile.png" alt="Dashboard on a phone" width="25%">
</p>

## Features

- **Firmware in C** for the Adafruit Feather ESP32-S2: reads the BME280 every 60 seconds and on a button press, posts the reading as JSON, and blinks the LED on each send
- **Register-level GPIO**: the LED and BOOT button are driven through the ESP32-S2's memory-mapped GPIO registers rather than `digitalWrite`/`digitalRead`
- **Non-blocking timing** with `millis()`, and automatic Wi-Fi reconnection if the network drops
- **REST API** with Pydantic validation (out-of-range readings are rejected with `422`, unknown devices with `404`)
- **Time-bucketed aggregation**: a summary endpoint groups readings by minute, hour or day in SQL (`date_trunc` + `GROUP BY`), so the chart stays fast from 1 hour to 30 days
- **Dashboard** with a hero card for current conditions, a Recharts line chart with metric buttons and a range slider, a table of recent readings, and an online / stale / offline status indicator
- **Light and dark mode** that follows the system setting, and a responsive layout down to phone width

## Architecture

```mermaid
flowchart LR
    A["Adafruit Feather ESP32-S2<br/>+ BME280 sensor"] -- "HTTP POST JSON<br/>every 60 s" --> B["FastAPI<br/>REST API"]
    B -- "SQLAlchemy ORM" --> C[("PostgreSQL")]
    D["React + TypeScript<br/>dashboard"] -- "HTTP GET<br/>polling" --> B
```

1. The Feather reads the sensor, formats the values as JSON with `snprintf`, and POSTs them to `/readings/`.
2. FastAPI validates the body with Pydantic, checks the device exists, and inserts a row through SQLAlchemy.
3. The dashboard polls the API: the latest reading for the hero and status, the last 100 readings for the table, and minute- or hour-level summaries for the chart depending on the selected range.

## Tech stack

| Layer | Technology |
|---|---|
| Hardware | Adafruit Feather ESP32-S2 with built-in BME280 (temperature, humidity, pressure) |
| Firmware | C/C++ (Arduino core for ESP32), `WiFi.h`, `HTTPClient`, Adafruit BME280 library |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy 2.x, pydantic-settings, Uvicorn |
| Database | PostgreSQL (psycopg 3 driver) |
| Frontend | React 19, TypeScript, Vite, Recharts, CSS Modules |

## Project structure

```
Embedded-Weather-Sensor-Project/
├── backend/
│   ├── main.py             API routes and Pydantic models
│   ├── models.py           SQLAlchemy table models
│   ├── database.py         Engine and per-request session
│   ├── config.py           Settings loaded from .env
│   ├── schema.sql          Table definitions
│   ├── requirements.txt
│   └── .env.example
├── firmware/
│   └── weather_sensor/
│       ├── weather_sensor.ino
│       └── secrets.example.h
└── frontend/
    ├── src/
    │   ├── App.tsx         State, polling and page layout
    │   ├── api.ts          Fetch functions for the API
    │   ├── types.ts        Shared TypeScript types
    │   ├── utils.ts        Sensor status logic
    │   └── components/     Hero, chart and table, each with a CSS Module
    └── .env.example
```

## API

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/readings/` | Store a reading. Returns `201` with the saved row, `404` if the device doesn't exist, `422` if a value is out of range. |
| `GET` | `/readings/` | Readings newest first. Query params: `limit` (1–1000, default 100), `device_id`, `since` (ISO 8601). |
| `GET` | `/readings/summary/` | Averages per time bucket, oldest first. Query params: `since` (required), `bucket_time_frame` (`minute`, `hour` or `day`), `device_id`. |
| `GET` | `/dbcheck` | Confirms the API can reach the database. |

Interactive docs are available at `http://localhost:8000/docs` while the backend is running.

**Example request body** for `POST /readings/`:

```json
{ "device_id": 1, "temp_c": 22.41, "humidity_pct": 38.20, "pressure_hpa": 981.73 }
```

**Validation ranges:** temperature −18 to 100 °C, humidity 0 to 100 %, pressure 300 to 1100 hPa. The same limits are enforced by `CHECK` constraints in the database. Responses also include `temp_f`, computed by the API.

## Running it locally

### Prerequisites

- PostgreSQL (with pgAdmin or `psql`)
- Python 3.11+
- Node.js 20.19+ or 22+
- Arduino IDE 2.x
- An Adafruit Feather ESP32-S2 with BME280 (for live data)

### 1. Database

Create a database named `iot_sensor`, run `backend/schema.sql` in it, then add a device for the Feather to post as:

```sql
INSERT INTO devices (name) VALUES ('Room');
```

### 2. Backend

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Edit `.env` and set `DATABASE_URL` to your own Postgres username and password:

```
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/iot_sensor
```

Start the API. `--host 0.0.0.0` lets the Feather reach it from elsewhere on the network:

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

On Windows, allow Python through the firewall on port 8000 when prompted, or the Feather's requests won't get through.

### 3. Frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

`.env` holds `VITE_API_URL` (default `http://127.0.0.1:8000`). Open `http://localhost:5173`.

### 4. Firmware

1. In Arduino IDE, add the ESP32 board package URL under **Preferences → Additional boards manager URLs**:
   `https://espressif.github.io/arduino-esp32/package_esp32_index.json`
2. Install **esp32** by Espressif from the Boards Manager, and **Adafruit BME280 Library** from the Library Manager.
3. Copy `secrets.example.h` to `secrets.h` in the same folder and fill in your Wi-Fi name and your computer's local IP address in `API_URL`.
4. Select the board **Adafruit Feather ESP32-S2**, set **USB CDC On Boot** to **Enabled**, choose the port, and upload.
5. Open the Serial Monitor at 115200 baud. The Feather prints its IP, then a `201` response for each reading it sends.

The Feather uses a 2.4 GHz network, and it must be on the same network as the computer running the API.

## What's next

- Deploy the API and database to the cloud, with HTTPS from the Feather
- Device authentication with an API key header on `POST /readings/`
- Automated tests with pytest and FastAPI's `TestClient` against a separate test database
- Docker Compose for the API and database, and Alembic for schema migrations
- GitHub Actions to type-check the frontend and run the tests on every push
- Support for multiple sensors, and alerts when readings cross a threshold