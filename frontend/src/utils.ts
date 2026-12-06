export const getSensorStatus = (recorded_at: string, now: number): 'online' | 'stale' | 'offline' => {
    const lastSensorReadingTime = new Date(recorded_at).getTime();
    const timeDifference = now - lastSensorReadingTime;
    if (timeDifference <= 3 * 60 * 1000) {
        return 'online';
    }

    else if (timeDifference > 3 * 60 * 1000 && timeDifference <= 10 * 60 * 1000) {
        return 'stale'
    }

    return 'offline';
}