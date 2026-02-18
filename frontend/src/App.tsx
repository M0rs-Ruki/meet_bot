import { useState } from 'react'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { ThemeToggle } from './components/ui/theme-toggle'
import { Video, ExternalLink } from 'lucide-react'

function App() {
  const [zoomLink, setZoomLink] = useState('')
  const [googleMeetLink, setGoogleMeetLink] = useState('')
  const [teamsLink, setTeamsLink] = useState('')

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
            </div>
            <div className="space-y-3">
              <Input
                type="url"
                placeholder="Enter Zoom meeting link"
                value={zoomLink}
                onChange={(e) => setZoomLink(e.target.value)}
                className="w-full"
              />
              <Button 
                onClick={handleJoinZoom}
                className="w-full"
                disabled={!zoomLink.trim()}
              >
                <ExternalLink className="w-4 h-4" />
                Join Zoom Meeting
              </Button>
            </div>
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
