import { useState, useEffect } from 'react'
import { Sidebar, ChatArea, ChatInput, ModelSelector, SettingsPanel, ErrorBoundary } from '@/components'
import { useModelStore } from '@/stores'
import { cn } from '@/lib/utils'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { fetchModels, selectedModel } = useModelStore()
  
  useEffect(() => {
    fetchModels()
  }, [fetchModels])
  
  return (
    <ErrorBoundary>
      <div className="h-screen flex bg-zinc-950 text-white">
        <Sidebar 
          isOpen={sidebarOpen} 
          onToggle={() => setSidebarOpen(!sidebarOpen)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        
        <div className={cn(
          'flex-1 flex flex-col transition-all duration-300',
          sidebarOpen ? 'ml-64' : 'ml-0'
        )}>
          <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <div className="flex items-center gap-4">
              <ModelSelector />
            </div>
            <div className="text-xs text-zinc-500">
              {selectedModel ? `Using ${selectedModel}` : 'No model selected'}
            </div>
          </header>
          
          <ChatArea />
          <ChatInput />
        </div>
        
        <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </ErrorBoundary>
  )
}

export default App