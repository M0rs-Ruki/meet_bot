/**
 * Parse Zoom meeting link to get meeting number and password.
 * Supports:
 * - zoom.us/j/123456789, zoom.us/j/123456789?pwd=xxx
 * - app.zoom.us/wc/12345678901/start?pwd=xxx (PWA / start links)
 * - zoom.us/s/123456789
 */
export function parseZoomMeetingLink(link: string): { meetingNumber: string; password?: string } | null {
  if (!link || typeof link !== 'string') return null;

  const trimmed = link.trim();

  // Match app.zoom.us/wc/MEETING_NUMBER/start?fromPWA=1&pwd=PASSWORD (PWA start links)
  const wcMatch = trimmed.match(/app\.zoom\.us\/wc\/(\d{9,11})\/start/);
  if (wcMatch) {
    const meetingNumber = wcMatch[1];
    const pwdMatch = trimmed.match(/[?&]pwd=([^&\s]+)/);
    const password = pwdMatch ? decodeURIComponent(pwdMatch[1].replace(/\+/g, ' ')) : undefined;
    return { meetingNumber, password };
  }

  // Match zoom.us/j/MEETING_NUMBER or zoom.us/j/MEETING_NUMBER?pwd=PASSWORD
  const jMatch = trimmed.match(/zoom\.us\/j\/(\d{9,11})(?:\?.*pwd=([^&\s]+))?/);
  if (jMatch) {
    const password = jMatch[2] ? decodeURIComponent(jMatch[2].replace(/\+/g, ' ')) : undefined;
    return { meetingNumber: jMatch[1], password };
  }

  // Match zoom.us/s/MEETING_NUMBER or /s/MEETING_NUMBER?pwd=...
  const sMatch = trimmed.match(/zoom\.us\/s\/(\d{9,11})(?:\?.*pwd=([^&\s]+))?/);
  if (sMatch) {
    const password = sMatch[2] ? decodeURIComponent(sMatch[2].replace(/\+/g, ' ')) : undefined;
    return { meetingNumber: sMatch[1], password };
  }

  // Match meeting number only (9-11 digits)
  const numMatch = trimmed.match(/(\d{9,11})/);
  if (numMatch) {
    return { meetingNumber: numMatch[1] };
  }
  return null;
}
