import type { Alert } from './alerts.ts';
import type { Client } from './types.ts';

const CALM = 1024;
const EFFECT: Record<Alert['level'], number> = { urgent: -20, watch: -7, good: 4 };
const LOWEST = 964;
const HIGHEST = 1032;

export type Weather = 'fair' | 'changeable' | 'rain' | 'storm';
export type Area = Client & { pressure: number; weather: Weather; alerts: Alert[] };

export const WEATHER_NAMES: Record<Weather, string> = {
  fair: 'Fair',
  changeable: 'Changeable',
  rain: 'Rain',
  storm: 'Storm',
};

export function pressureOf(alerts: Pick<Alert, 'level'>[]): number {
  const pressure = alerts.reduce((sum, { level }) => sum + EFFECT[level], CALM);
  return Math.min(HIGHEST, Math.max(LOWEST, pressure));
}

export function weatherOf(pressure: number): Weather {
  if (pressure >= 1016) return 'fair';
  if (pressure >= 1004) return 'changeable';
  return pressure >= 988 ? 'rain' : 'storm';
}

export function areasOf(clients: Client[], alerts: Alert[]): Area[] {
  return clients.map((client) => {
    const own = alerts.filter(({ client_id }) => client_id === client.id);
    const pressure = pressureOf(own);
    return { ...client, pressure, weather: weatherOf(pressure), alerts: own };
  });
}
