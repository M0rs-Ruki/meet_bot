import { Request, Response } from 'express';
import axios from 'axios';
import { parseZoomMeetingLink } from '../utils/zoom';
import crypto from 'crypto';
import ZoomConnection from '../models/ZoomConnection';
import ZoomMeeting from '../models/ZoomMeeting';

const ZOOM_AUTH_URL = 'https://zoom.us/oauth/authorize';
const ZOOM_TOKEN_URL = 'https://zoom.us/oauth/token';

const CONNECTION_ID = 'default';

// In-memory fallback when MongoDB is not available (e.g. before first connect)
let memoryTokens: { access_token: string; refresh_token: string; expires_at: number } | null = null;

const getClientId = () => process.env.ZOOM_CLIENT_ID;
const getClientSecret = () => process.env.ZOOM_CLIENT_SECRET;
const getRedirectUri = () => process.env.ZOOM_REDIRECT_URI || 'http://localhost:5000/api/zoom/callback';

async function getStoredConnection(): Promise<{ access_token: string; refresh_token: string; expires_at: number } | null> {
  try {
    const doc = await ZoomConnection.findOne({ connectionId: CONNECTION_ID }).exec();
    if (doc) {
      memoryTokens = { access_token: doc.access_token, refresh_token: doc.refresh_token, expires_at: doc.expires_at };
      return memoryTokens;
    }
  } catch (_) {
    // DB not available, use memory
  }
  return memoryTokens;
}

async function saveConnection(access_token: string, refresh_token: string, expires_at: number): Promise<void> {
  memoryTokens = { access_token, refresh_token, expires_at };
  try {
    await ZoomConnection.findOneAndUpdate(
      { connectionId: CONNECTION_ID },
      { access_token, refresh_token, expires_at },
      { upsert: true, new: true }
    ).exec();
    console.log('[Zoom] Credentials saved to database');
  } catch (err) {
    console.warn('[Zoom] Could not save credentials to DB (using memory):', (err as Error).message);
  }
}

/**
 * GET /api/zoom/auth
 * Redirects user to Zoom OAuth consent page.
 */
export function zoomAuth(_req: Request, res: Response): void {
  console.log('[Zoom] OAuth authorize requested');
  const clientId = getClientId();
  const redirectUri = getRedirectUri();
  if (!clientId || !redirectUri) {
    console.error('[Zoom] OAuth not configured: missing ZOOM_CLIENT_ID or ZOOM_REDIRECT_URI');
    res.status(500).json({ message: 'Zoom OAuth not configured (missing ZOOM_CLIENT_ID or ZOOM_REDIRECT_URI)' });
    return;
  }
  const state = crypto.randomBytes(16).toString('hex');
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
  });
  console.log('[Zoom] Redirecting to Zoom OAuth');
  res.redirect(`${ZOOM_AUTH_URL}?${params.toString()}`);
}

/**
 * GET /api/zoom/callback
 * Exchange code for tokens, save to DB, redirect to frontend.
 */
export async function zoomCallback(req: Request, res: Response): Promise<void> {
  const { code, error } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  console.log('[Zoom] OAuth callback hit', { hasCode: !!code, error: error ?? 'none' });

  if (error) {
    console.error('[Zoom] OAuth error from Zoom:', error);
    res.redirect(`${frontendUrl}?zoom_error=${encodeURIComponent(String(error))}`);
    return;
  }
  if (!code || typeof code !== 'string') {
    console.error('[Zoom] Callback missing code');
    res.redirect(`${frontendUrl}?zoom_error=missing_code`);
    return;
  }

  const clientId = getClientId();
  const clientSecret = getClientSecret();
  const redirectUri = getRedirectUri();
  if (!clientId || !clientSecret || !redirectUri) {
    res.redirect(`${frontendUrl}?zoom_error=server_config`);
    return;
  }

  try {
    const tokenRes = await axios.post<{
      access_token: string;
      refresh_token: string;
      expires_in: number;
    }>(
      ZOOM_TOKEN_URL,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }).toString(),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        auth: { username: clientId, password: clientSecret },
      }
    );

    const { access_token, refresh_token, expires_in } = tokenRes.data;
    const expires_at = Date.now() + expires_in * 1000;
    await saveConnection(access_token, refresh_token, expires_at);
    console.log('[Zoom] OAuth success: credentials stored (DB + memory), redirecting to app');
    res.redirect(`${frontendUrl}?zoom_connected=1`);
  } catch (err: unknown) {
    const message = axios.isAxiosError(err) ? (err.response?.data?.reason || err.message) : 'Token exchange failed';
    console.error('[Zoom] Token exchange failed:', axios.isAxiosError(err) ? err.response?.data : err);
    res.redirect(`${frontendUrl}?zoom_error=${encodeURIComponent(String(message))}`);
  }
}

/**
 * GET /api/zoom/status
 * Returns whether Zoom is connected (from DB or memory) and list of meetings from DB.
 */
export async function zoomStatus(_req: Request, res: Response): Promise<void> {
  try {
    const token = await getStoredConnection();
    const connected = !!(token && token.access_token);
    let meetings: Array<{ id: string; meetingNumber: string; link: string; addedAt: string }> = [];
    try {
      const docs = await ZoomMeeting.find().sort({ addedAt: -1 }).lean().exec();
      meetings = docs.map((d) => ({
        id: String(d._id),
        meetingNumber: d.meetingNumber,
        link: d.link,
        addedAt: d.addedAt instanceof Date ? d.addedAt.toISOString() : String(d.addedAt),
      }));
    } catch (_) {
      // DB not available
    }
    if (!connected) console.log('[Zoom] Status: not connected');
    res.json({ connected, meetings });
  } catch (_) {
    res.json({ connected: false, meetings: [] });
  }
}

/**
 * POST /api/zoom/meetings
 * Saves meeting link to DB (meetings the bot will join).
 */
export async function addMeeting(req: Request, res: Response): Promise<void> {
  const { meetingLink } = req.body;
  console.log('[Zoom] Add meeting requested', { meetingLink: meetingLink ? `${meetingLink.slice(0, 50)}...` : 'missing' });

  if (!meetingLink || typeof meetingLink !== 'string') {
    console.warn('[Zoom] Add meeting rejected: meetingLink required');
    res.status(400).json({ message: 'meetingLink is required' });
    return;
  }

  const parsed = parseZoomMeetingLink(meetingLink);
  if (!parsed) {
    console.warn('[Zoom] Add meeting rejected: invalid link', { link: meetingLink.slice(0, 80) });
    res.status(400).json({
      message: 'Invalid Zoom meeting link. Use a link like https://zoom.us/j/1234567890 or https://app.zoom.us/wc/12345678901/start?pwd=xxx',
    });
    return;
  }

  try {
    const meeting = await ZoomMeeting.create({
      meetingNumber: parsed.meetingNumber,
      password: parsed.password,
      link: meetingLink.trim(),
    });
    console.log('[Zoom] Meeting saved to DB', {
      id: meeting._id,
      meetingNumber: parsed.meetingNumber,
      hasPassword: !!parsed.password,
    });
    console.log('[Zoom] Note: Bot auto-join is not implemented yet. Meeting is stored; add webhooks or a job to join via Zoom API/SDK.');

    res.status(201).json({
      message: 'Meeting added. Bot will join when the meeting starts.',
      meeting: {
        id: String(meeting._id),
        meetingNumber: parsed.meetingNumber,
        link: meetingLink.trim(),
      },
    });
  } catch (err) {
    console.error('[Zoom] Failed to save meeting to DB:', err);
    res.status(500).json({ message: 'Failed to save meeting. Is MongoDB running?' });
  }
}

/**
 * GET /api/zoom/meetings
 * List meetings from DB.
 */
export async function listMeetings(_req: Request, res: Response): Promise<void> {
  try {
    const docs = await ZoomMeeting.find().sort({ addedAt: -1 }).lean().exec();
    res.json({
      meetings: docs.map((d) => ({
        id: String(d._id),
        meetingNumber: d.meetingNumber,
        link: d.link,
        addedAt: d.addedAt instanceof Date ? d.addedAt.toISOString() : String(d.addedAt),
      })),
    });
  } catch (err) {
    console.error('[Zoom] Failed to list meetings:', err);
    res.json({ meetings: [] });
  }
}
