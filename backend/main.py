from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel,ConfigDict, Field, computed_field
from datetime import datetime
from typing import Annotated, Literal
from fastapi import Depends
from sqlalchemy import func, text, select
from sqlalchemy.orm import Session
from database import get_session
from models import Device, SensorReading
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["Content-Type"],
)

class ReadingIn(BaseModel):
    device_id: int
    temp_c: float = Field(ge=-18, le=100)
    humidity_pct: float = Field(ge=0, le=100)
    pressure_hpa: float = Field(ge=300, le=1100)

class ReadingOut(BaseModel):
    reading_id: int
    device_id: int
    @computed_field
    @property
    def temp_f(self) -> float:
        return self.temp_c * 9/5 + 32
    temp_c: float
    humidity_pct: float
    pressure_hpa: float
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ReadingsSummaryOut(BaseModel):
    bucket_start: datetime

    @computed_field
    @property
    def temp_f(self) -> float:
        return self.temp_c * 9/5 + 32
    
    temp_c: float
    humidity_pct: float
    pressure_hpa: float
    readings_count: int

    model_config = ConfigDict(from_attributes=True)


@app.post("/readings/", status_code=201)
def post_item(session: Annotated[Session, Depends(get_session)], readings: ReadingIn) -> ReadingOut:

    device = session.get(Device, readings.device_id)
    if device is None:
        raise HTTPException(status_code=404, detail=f"Device with id {readings.device_id} not found")

    sensor_reading_row = SensorReading(**readings.model_dump())
    session.add(sensor_reading_row)
    session.commit()
    session.refresh(sensor_reading_row)
    return sensor_reading_row

@app.get("/readings/")
def get_item(session: Annotated[Session, Depends(get_session)], limit: Annotated[int, Query(ge=1, le=1000)] = 100, 
             device_id: int | None = None, since: datetime | None = None) -> list[ReadingOut]:

    statement = select(SensorReading)
    if device_id is not None:
        statement = statement.where(SensorReading.device_id == device_id)
    if since is not None:
        statement = statement.where(SensorReading.recorded_at >= since)
    statement = statement.order_by(SensorReading.recorded_at.desc()).limit(limit)

    sensor_reading_rows = session.execute(statement).scalars().all()
    return sensor_reading_rows

@app.get("/readings/summary/")
def get_summary(session: Annotated[Session, Depends(get_session)], since: datetime, 
                bucket_time_frame: Literal["minute", "hour", "day"], 
                device_id: int | None = None) -> list[ReadingsSummaryOut]:
    
    bucket_start = func.date_trunc(bucket_time_frame, SensorReading.recorded_at).label("bucket_start")
    avg_temp_c = func.avg(SensorReading.temp_c).label("temp_c")
    avg_humidity_pct = func.avg(SensorReading.humidity_pct).label("humidity_pct")
    avg_pressure_hpa = func.avg(SensorReading.pressure_hpa).label("pressure_hpa")
    readings_count = func.count().label("readings_count")

    
    statement = select(bucket_start, avg_temp_c, avg_humidity_pct, avg_pressure_hpa, readings_count)

    if device_id is not None:
        statement = statement.where(SensorReading.device_id == device_id)

    statement = statement.where(SensorReading.recorded_at >= since)
    statement = statement.group_by(bucket_start)
    statement = statement.order_by(bucket_start)

    return session.execute(statement).all()

@app.get("/dbcheck")
def db_check(session: Annotated[Session, Depends(get_session)]):
    return {"result": session.execute(text("SELECT 1")).scalar()}