export type Reading = {
    reading_id: number;
    device_id: number;
    temp_f: number;
    temp_c: number;
    humidity_pct: number;
    pressure_hpa: number;
    recorded_at: string;
}

export type ReadingsSummary = {
    bucket_start: string;
    temp_f: number;
    temp_c: number;
    humidity_pct: number;
    pressure_hpa: number;
    readings_count: number;
}