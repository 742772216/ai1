import { NODE_DEFINITIONS, NODE_COLORS } from '../../nodes/nodeRegistry'
import type { NodeCategory } from '../../types'
import { cn } from '../../lib/utils'
import { Layers } from 'lucide-react'

const categoryLabels: Record<NodeCategory, string> = {
  input: '输入',
  ai: 'AI 处理',
  output: '输出',
  utility: '工具',
}

const categoryOrder: NodeCategory[] = ['input', 'ai', 'output', 'utility']

export function NodePalette() {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="w-60 h-full bg-panel border-r border-border flex flex-col select-none">
      <div className="px-4 py-3.5 border-b border-border flex items-center gap-2">
        <Layers size={16} className="text-accent" />
        <div>
          <h2 className="text-sm font-heading font-bold text-text-primary">节点库</h2>
          <p className="text-[11px] text-text-secondary leading-tight">拖拽节点到画布</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {categoryOrder.map((category) => {
          const nodes = NODE_DEFINITIONS.filter((n) => n.category === category)
          if (nodes.length === 0) return null

          return (
            <div key={category}>
              <h3
                className="text-[11px] font-heading font-bold uppercase tracking-wider mb-2 px-1 flex items-center gap-1.5"
                style={{ color: NODE_COLORS[category] }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: NODE_COLORS[category] }} />
                {categoryLabels[category]}
              </h3>
              <div className="space-y-1.5">
                {nodes.map((node) => (
                  <div
                    key={node.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, node.id)}
                    className={cn(
                      'group flex items-start gap-2.5 px-3 py-2.5 rounded-lg cursor-grab active:cursor-grabbing',
                      'bg-surface border border-border hover:border-border-focus/50 hover:bg-surface-hover transition-all duration-150',
                    )}
                  >
                    <div
                      className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                      style={{ backgroundColor: node.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-text-primary truncate">
                        {node.label}
                      </div>
                      <div className="text-[11px] text-text-secondary truncate mt-0.5 leading-snug">
                        {node.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
