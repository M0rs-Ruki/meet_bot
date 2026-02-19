import { useState, useEffect } from 'react'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { ThemeToggle } from './components/ui/theme-toggle'
import { Video, ExternalLink, Link2, Bot } from 'lucide-react'
import { api, type ZoomStatus } from './lib/api'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function App() {
  const [zoomLink, setZoomLink] = useState('')
  const [googleMeetLink, setGoogleMeetLink] = useState('')
  const [teamsLink, setTeamsLink] = useState('')
  const [zoomStatus, setZoomStatus] = useState<ZoomStatus | null>(null)
  const [zoomMessage, setZoomMessage] = useState<string | null>(null)
  const [zoomAdding, setZoomAdding] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('zoom_connected') === '1') {
      setZoomMessage('Zoom connected successfully!')
      window.history.replaceState({}, '', window.location.pathname)
    }
    if (params.get('zoom_error')) {
      setZoomMessage('Zoom error: ' + params.get('zoom_error'))
      window.history.replaceState({}, '', window.location.pathname)
    }
    api.get<ZoomStatus>('/api/zoom/status').then(setZoomStatus).catch(() => setZoomStatus({ connected: false, meetings: [] }))
  }, [])

  const refreshZoomStatus = () => {
    api.get<ZoomStatus>('/api/zoom/status').then(setZoomStatus).catch(() => setZoomStatus({ connected: false, meetings: [] }))
  }

  const handleConnectZoom = () => {
    window.location.href = `${API_BASE}/api/zoom/auth`
  }

  const handleAddZoomMeeting = async () => {
    if (!zoomLink.trim()) return
    setZoomAdding(true)
    setZoomMessage(null)
    try {
      const res = await api.post<{ message: string; meeting: { id: string; meetingNumber: string; link: string } }>('/api/zoom/meetings', { meetingLink: zoomLink.trim() })
      setZoomMessage(res.message)
      setZoomLink('')
      refreshZoomStatus()
    } catch (e) {
      const err = e as Response
      const data = await err.json().catch(() => ({}))
      setZoomMessage(data.message || 'Failed to add meeting')
    } finally {
      setZoomAdding(false)
    }
  }

  const handleJoinZoom = () => {
    if (zoomLink.trim()) {
      window.open(zoomLink, '_blank')
    }
  }

  const handleJoinGoogleMeet = () => {
    if (googleMeetLink.trim()) {
      window.open(googleMeetLink, '_blank')
    }
  }

  const handleJoinTeams = () => {
    if (teamsLink.trim()) {
      window.open(teamsLink, '_blank')
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <ThemeToggle />
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Meeting Links
          </h1>
          <p className="text-muted-foreground">
            Join your meetings quickly and easily
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Zoom Section */}
          <div className="p-6 border rounded-lg bg-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Video className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold">Zoom</h2>
              {zoomStatus?.connected && (
                <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-0.5 rounded">Connected</span>
              )}
            </div>
            {zoomMessage && (
              <p className="text-sm text-muted-foreground border border-border rounded px-3 py-2">{zoomMessage}</p>
            )}
            <div className="space-y-3">
              {!zoomStatus?.connected ? (
                <Button onClick={handleConnectZoom} className="w-full" variant="secondary">
                  <Link2 className="w-4 h-4" />
                  Connect Zoom (OAuth)
                </Button>
              ) : (
                <>
                  <Input
                    type="url"
                    placeholder="Enter Zoom meeting link (e.g. https://zoom.us/j/1234567890)"
                    value={zoomLink}
                    onChange={(e) => setZoomLink(e.target.value)}
                    className="w-full"
                  />
                  <Button
                    onClick={handleAddZoomMeeting}
                    className="w-full"
                    disabled={!zoomLink.trim() || zoomAdding}
                  >
                    <Bot className="w-4 h-4" />
                    {zoomAdding ? 'Adding…' : 'Add meeting & bot will join'}
                  </Button>
                  <Button onClick={handleJoinZoom} variant="outline" className="w-full" disabled={!zoomLink.trim()}>
                    <ExternalLink className="w-4 h-4" />
                    Join meeting myself
                  </Button>
                </>
              )}
            </div>
            {zoomStatus?.meetings && zoomStatus.meetings.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-sm font-medium text-muted-foreground mb-1">Added meetings (bot will join):</p>
                <ul className="text-sm space-y-1">
                  {zoomStatus.meetings.map((m) => (
                    <li key={m.id} className="truncate">
                      {m.meetingNumber} — {m.link}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Google Meet Section */}
          <div className="p-6 border rounded-lg bg-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Video className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-semibold">Google Meet</h2>
            </div>
            <div className="space-y-3">
              <Input
                type="url"
                placeholder="Enter Google Meet link"
                value={googleMeetLink}
                onChange={(e) => setGoogleMeetLink(e.target.value)}
                className="w-full"
              />
              <Button 
                onClick={handleJoinGoogleMeet}
                className="w-full"
                variant="secondary"
                disabled={!googleMeetLink.trim()}
              >
                <ExternalLink className="w-4 h-4" />
                Join Google Meet
              </Button>
            </div>
          </div>

          {/* Microsoft Teams Section */}
          <div className="p-6 border rounded-lg bg-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Video className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h2 className="text-xl font-semibold">Microsoft Teams</h2>
            </div>
            <div className="space-y-3">
              <Input
                type="url"
                placeholder="Enter Teams meeting link"
                value={teamsLink}
                onChange={(e) => setTeamsLink(e.target.value)}
                className="w-full"
              />
              <Button 
                onClick={handleJoinTeams}
                className="w-full"
                variant="outline"
                disabled={!teamsLink.trim()}
              >
                <ExternalLink className="w-4 h-4" />
                Join Teams Meeting
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
