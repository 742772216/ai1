import { useEffect, useCallback, useRef, useState } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { Toolbar } from './components/Toolbar/Toolbar'
import { NodePalette } from './components/NodePalette/NodePalette'
import { FlowCanvas } from './components/Canvas/FlowCanvas'
import { PropertyPanel } from './components/PropertyPanel/PropertyPanel'
import { PreviewPanel } from './components/PreviewPanel/PreviewPanel'
import { SettingsModal } from './components/SettingsModal/SettingsModal'
import { useWorkflowStore } from './store/workflowStore'
import {
  buildWorkflowFile,
  downloadWorkflowFile,
  readWorkflowFile,
  saveToLocalStorage,
} from './lib/storage'
import type { WorkflowFile } from './types'

function App() {
  const {
    workflowName,
    nodes,
    edges,
    loadWorkflow,
    setWorkflowName,
    undo,
    redo,
  } = useWorkflowStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const handleSave = useCallback(() => {
    const file = buildWorkflowFile(workflowName, nodes, edges)
    downloadWorkflowFile(file)
    saveToLocalStorage(workflowName, file)
  }, [workflowName, nodes, edges])

  const handleOpen = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      try {
        const data = await readWorkflowFile(file)
        loadWorkflow(data.nodes, data.edges)
        setWorkflowName(data.name)
      } catch (err) {
        alert('无法读取工作流文件：' + (err instanceof Error ? err.message : String(err)))
      }
      e.target.value = ''
    },
    [loadWorkflow, setWorkflowName],
  )

  // Auto-load demo workflow on first mount if canvas is empty
  useEffect(() => {
    if (nodes.length > 0) return
    fetch('/samples/demo.vsa.json')
      .then((res) => res.json())
      .then((data: WorkflowFile) => {
        loadWorkflow(data.nodes, data.edges)
        setWorkflowName(data.name)
      })
      .catch(() => {
        // Demo not available, leave canvas empty
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 's':
            e.preventDefault()
            handleSave()
            break
          case 'o':
            e.preventDefault()
            handleOpen()
            break
          case 'z':
            e.preventDefault()
            if (e.shiftKey) {
              redo()
            } else {
              undo()
            }
            break
          case 'y':
            e.preventDefault()
            redo()
            break
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleSave, handleOpen, undo, redo])

  return (
      <ReactFlowProvider>
      <div className="flex flex-col w-full h-full bg-canvas">
        <Toolbar onSettings={() => setSettingsOpen(true)} />
        <div className="flex flex-1 overflow-hidden">
          <NodePalette />
          <FlowCanvas />
          <PropertyPanel />
          <PreviewPanel />
        </div>
      </div>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <input
        ref={fileInputRef}
        type="file"
        accept=".vsa.json,.json"
        onChange={handleFileChange}
        className="hidden"
      />
    </ReactFlowProvider>
  )
}

export default App
