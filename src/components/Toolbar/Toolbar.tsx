import { useRef } from 'react'
import {
  Play,
  Save,
  FolderOpen,
  Download,
  Settings,
  Trash2,
  Film,
  Undo2,
  Redo2,
} from 'lucide-react'
import { useWorkflowStore } from '../../store/workflowStore'
import {
  buildWorkflowFile,
  downloadWorkflowFile,
  readWorkflowFile,
  saveToLocalStorage,
} from '../../lib/storage'
import { executeWorkflow } from '../../engine/executor'
import { storyboardToMarkdown } from '../../exporters/toMarkdown'
import { storyboardToJSON } from '../../exporters/toJSON'
import { shotsToCSV } from '../../exporters/toCSV'
import type { Shot, Outline, Storyboard } from '../../models/storyboard'
import { cn } from '../../lib/utils'

interface ToolbarProps {
  onSettings?: () => void
}

export function Toolbar({ onSettings }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const {
    workflowName,
    setWorkflowName,
    resetWorkflow,
    undo,
    redo,
    nodes,
    edges,
    loadWorkflow,
    execution,
    past,
    future,
    setExecution,
    setExecutionOutputs,
    executionOutputs,
  } = useWorkflowStore()

  const handleRun = async () => {
    setExecution({ status: 'running', message: '正在执行工作流...' })
    try {
      const result = await executeWorkflow(nodes, edges, (nodeId, status, message) => {
        const node = nodes.find((n) => n.id === nodeId)
        const label = (node?.data.label as string) || nodeId
        setExecution({
          status: status === 'error' ? 'error' : 'running',
          message: `[${label}] ${message || status}`,
        })
      })
      setExecutionOutputs(result.outputs)
      setExecution({
        status: result.success ? 'success' : 'error',
        message: result.message,
      })
    } catch (err) {
      setExecution({
        status: 'error',
        message: err instanceof Error ? err.message : String(err),
      })
    }
  }

  const handleSave = () => {
    const file = buildWorkflowFile(workflowName, nodes, edges)
    downloadWorkflowFile(file)
    saveToLocalStorage(workflowName, file)
  }

  const handleOpenClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
  }

  const handleExport = () => {
    const exportNode = nodes.find(
      (n) =>
        (n.data.nodeType === 'export_node' || n.data.nodeType === 'storyboard_output') &&
        executionOutputs[n.id]?.shots,
    )

    if (!exportNode) {
      alert('请先运行工作流并确保有分镜输出节点')
      return
    }

    const outputs = executionOutputs[exportNode.id]
    const shots = outputs?.shots as Shot[] | undefined
    const outline = outputs?.outline as Outline | undefined

    if (!shots || shots.length === 0) {
      alert('没有可导出的分镜数据')
      return
    }

    const format = (exportNode.data.format as string) || 'markdown'
    const filenameBase = (exportNode.data.filename as string) || workflowName || 'storyboard'

    if (format === 'markdown') {
      const storyboard: Storyboard = {
        version: '1.0',
        metadata: {
          title: outline?.title || workflowName,
          topic: outline?.theme || '',
          style: '',
          durationSeconds: outline?.totalDurationSeconds || 0,
          audience: '',
          createdAt: new Date().toISOString(),
          model: '',
        },
        outline: outline || { title: '', theme: '', totalDurationSeconds: 0, acts: [] },
        shots,
      }
      const content = storyboardToMarkdown(storyboard)
      downloadTextFile(content, `${filenameBase}.md`, 'text/markdown')
    } else if (format === 'json') {
      const storyboard: Storyboard = {
        version: '1.0',
        metadata: {
          title: outline?.title || workflowName,
          topic: outline?.theme || '',
          style: '',
          durationSeconds: outline?.totalDurationSeconds || 0,
          audience: '',
          createdAt: new Date().toISOString(),
          model: '',
        },
        outline: outline || { title: '', theme: '', totalDurationSeconds: 0, acts: [] },
        shots,
      }
      const content = storyboardToJSON(storyboard)
      downloadTextFile(content, `${filenameBase}.json`, 'application/json')
    } else if (format === 'csv') {
      const content = shotsToCSV(shots)
      downloadTextFile(content, `${filenameBase}.csv`, 'text/csv')
    } else {
      alert(`暂不支持的导出格式：${format}`)
    }
  }

  return (
    <div className="h-14 bg-panel border-b border-border flex items-center justify-between px-4 shrink-0 select-none">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5 text-accent">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-surface border border-border">
            <Film size={18} />
          </div>
          <span className="font-heading font-bold text-sm tracking-tight text-text-primary">
            视频脚本工坊
          </span>
        </div>
        <div className="h-6 w-px bg-border" />
        <input
          type="text"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          className="bg-surface border border-border rounded-md px-3 py-1.5 text-sm text-text-primary placeholder-text-tertiary focus:outline-none focus:border-border-focus focus:ring-1 focus:ring-accent transition-colors w-56 font-medium"
          placeholder="工作流名称"
        />
      </div>

      <div className="flex items-center gap-2">
        <ToolbarButton onClick={handleRun} variant="accent" icon={<Play size={15} />}>
          运行
        </ToolbarButton>
        <div className="w-px h-6 bg-border mx-1" />
        <ToolbarGroup>
          <ToolbarButton onClick={undo} disabled={past.length === 0} icon={<Undo2 size={15} />}>
            撤销
          </ToolbarButton>
          <ToolbarButton onClick={redo} disabled={future.length === 0} icon={<Redo2 size={15} />}>
            重做
          </ToolbarButton>
        </ToolbarGroup>
        <div className="w-px h-6 bg-border mx-1" />
        <ToolbarGroup>
          <ToolbarButton onClick={handleSave} icon={<Save size={15} />}>
            保存
          </ToolbarButton>
          <ToolbarButton onClick={handleOpenClick} icon={<FolderOpen size={15} />}>
            打开
          </ToolbarButton>
          <ToolbarButton onClick={handleExport} icon={<Download size={15} />}>
            导出
          </ToolbarButton>
        </ToolbarGroup>
        <div className="w-px h-6 bg-border mx-1" />
        <ToolbarGroup>
          <ToolbarButton onClick={resetWorkflow} icon={<Trash2 size={15} />}>
            清空
          </ToolbarButton>
          <ToolbarButton onClick={onSettings} icon={<Settings size={15} />}>
            设置
          </ToolbarButton>
        </ToolbarGroup>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".vsa.json,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      {execution.status !== 'idle' && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-surface border border-border rounded-full px-4 py-2 text-xs flex items-center gap-2.5 shadow-2xl">
          <div
            className={cn(
              'w-2 h-2 rounded-full',
              execution.status === 'running' && 'bg-accent animate-pulse',
              execution.status === 'success' && 'bg-success',
              execution.status === 'error' && 'bg-error',
            )}
          />
          <span className="text-text-secondary font-medium">{execution.message || execution.status}</span>
        </div>
      )}
    </div>
  )
}

function ToolbarGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center bg-surface rounded-lg border border-border p-0.5">
      {children}
    </div>
  )
}

function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

interface ToolbarButtonProps {
  children: React.ReactNode
  onClick?: () => void
  icon?: React.ReactNode
  variant?: 'default' | 'accent'
  disabled?: boolean
}

function ToolbarButton({
  children,
  onClick,
  icon,
  variant = 'default',
  disabled = false,
}: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-150',
        variant === 'accent'
          ? 'bg-accent text-black hover:bg-accent-hover shadow-sm'
          : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover',
        disabled && 'opacity-40 cursor-not-allowed hover:bg-transparent hover:text-text-secondary',
      )}
    >
      {icon}
      {children}
    </button>
  )
}
