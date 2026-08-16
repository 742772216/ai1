import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { getNodeDef } from './nodeRegistry'
import { cn } from '../lib/utils'
import { Loader2 } from 'lucide-react'
import { useWorkflowStore } from '../store/workflowStore'

function ScriptNodeComponent(props: NodeProps) {
  const { data, selected } = props
  const nodeType = (data.nodeType as string) || 'unknown'
  const def = getNodeDef(nodeType)
  const { execution } = useWorkflowStore()

  if (!def) {
    return (
      <div className="rounded-xl bg-error/10 px-4 py-2 text-error border border-error/30 text-xs font-medium">
        未知节点: {nodeType}
      </div>
    )
  }

  const borderColor = def.color
  const isRunning = execution.status === 'running' && execution.message?.includes(def.label)

  const renderValue = () => {
    if (data.value !== undefined && typeof data.value === 'string' && data.value) {
      return <div className="truncate max-w-[160px] text-text-primary">{data.value}</div>
    }
    if (data.value !== undefined && typeof data.value === 'number') {
      return <div className="text-text-primary font-mono">{data.value}s</div>
    }
    if (typeof data.provider === 'string' && data.provider) {
      return <div className="truncate text-text-secondary">{data.provider}</div>
    }
    if (typeof data.format === 'string' && data.format) {
      return <div className="text-text-secondary">.{data.format}</div>
    }
    if (nodeType === 'comment' && typeof data.value === 'string') {
      return <div className="whitespace-pre-wrap max-w-[200px] text-text-secondary leading-relaxed">{data.value}</div>
    }
    return <div className="text-text-tertiary italic text-[10px]">{def.description}</div>
  }

  return (
    <div
      className={cn(
        'min-w-[180px] max-w-[240px] rounded-xl border bg-panel shadow-xl transition-all duration-150 overflow-hidden',
        selected ? 'ring-2 ring-accent shadow-2xl' : 'hover:shadow-2xl',
      )}
      style={{ borderColor, borderTopWidth: '3px' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2.5 px-3.5 py-2.5"
        style={{ backgroundColor: `${borderColor}12` }}
      >
        {isRunning ? (
          <Loader2 size={12} className="animate-spin" style={{ color: borderColor }} />
        ) : (
          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: borderColor }} />
        )}
        <span className="text-sm font-heading font-semibold text-text-primary truncate">
          {def.label}
        </span>
      </div>

      {/* Body */}
      <div className="px-3.5 py-2.5 text-xs border-t border-border/50 min-h-[32px]">
        {renderValue()}
      </div>

      {/* Input handles */}
      {def.inputs.map((input, idx) => {
        const topOffset = 46 + idx * 20
        return (
          <Handle
            key={input.id}
            type="target"
            position={Position.Left}
            id={input.id}
            style={{
              top: topOffset,
              backgroundColor: '#4b4b5e',
              border: '2px solid #16161f',
              width: 10,
              height: 10,
            }}
          />
        )
      })}

      {/* Output handles */}
      {def.outputs.map((output, idx) => {
        const topOffset = 46 + idx * 20
        return (
          <Handle
            key={output.id}
            type="source"
            position={Position.Right}
            id={output.id}
            style={{
              top: topOffset,
              backgroundColor: '#4b4b5e',
              border: '2px solid #16161f',
              width: 10,
              height: 10,
            }}
          />
        )
      })}
    </div>
  )
}

export const ScriptNode = memo(ScriptNodeComponent)
