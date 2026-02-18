import { Button } from './components/ui/button'

function App() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            React + Vite + Tailwind + TanStack Query + shadcn/ui
          </h1>
          <p className="text-muted-foreground">
            Your frontend is ready to go! 🚀
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 border rounded-lg bg-card">
            <h2 className="text-xl font-semibold mb-2">Tech Stack</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✅ React 19</li>
              <li>✅ Vite</li>
              <li>✅ TypeScript</li>
              <li>✅ Tailwind CSS v4</li>
              <li>✅ TanStack Query</li>
              <li>✅ shadcn/ui</li>
            </ul>
          </div>

          <div className="p-6 border rounded-lg bg-card">
            <h2 className="text-xl font-semibold mb-4">Example Components</h2>
            <div className="flex flex-wrap gap-2">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
