const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = {
  get: <T>(path: string) => fetch(`${API_BASE}${path}`).then((r) => (r.ok ? r.json() : Promise.reject(r)) as Promise<T>),
  post: <T>(path: string, body: object) =>
    fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then((r) => (r.ok ? r.json() : Promise.reject(r)) as Promise<T>),
};

export type ZoomStatus = { connected: boolean; meetings: Array<{ id: string; meetingNumber: string; link: string; addedAt: string }> };
export type AddMeetingRes = { message: string; meeting: { id: string; meetingNumber: string; link: string } };
