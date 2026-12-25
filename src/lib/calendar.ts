// src/lib/calendar.ts
import { api } from './api';

export type CalendarStatus = {
  ok: boolean;
  configured: boolean;
  connected: boolean;
  connecting: boolean;
  connect_status: string;
  error: string | null;
  pause_during_meetings: boolean;
  in_meeting: boolean;
};

export async function getCalendarStatus(): Promise<CalendarStatus> {
  return api.get('/api/calendar/status');
}

export async function saveCalendarCredentials(client_id: string, client_secret: string) {
  return api.post('/api/calendar/credentials', { client_id, client_secret });
}

export async function connectCalendar() {
  return api.post('/api/calendar/connect');
}

export async function disconnectCalendar() {
  return api.post('/api/calendar/disconnect');
}

export async function getCalendarBusy(day?: string, force = false) {
  const qs = new URLSearchParams();
  if (day) qs.set('day', day);
  if (force) qs.set('force', 'true');
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return api.get(`/api/calendar/busy${suffix}`);
}