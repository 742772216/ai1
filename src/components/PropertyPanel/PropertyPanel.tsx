import { useWorkflowStore } from '../../store/workflowStore'
import { getNodeDef } from '../../nodes/nodeRegistry'
import type { Shot } from '../../models/storyboard'
import { formatDuration } from '../../lib/utils'
import { SlidersHorizontal, Trash2, Eye } from 'lucide-react'

export function PropertyPanel() {
  const { nodes, selectedNodeId, updateNodeData, removeNode } = useWorkflowStore()
  const selectedNode = nodes.find((n) => n.id === selectedNodeId)

  if (!selectedNode) {
    return (
      <div className="w-72 h-full bg-panel border-l border-border flex flex-col">
        <div className="px-4 py-3.5 border-b border-border flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-accent" />
          <h2 className="text-sm font-heading font-bold text-text-primary">属性面板</h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-text-secondary text-sm px-6 text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center">
            <SlidersHorizontal size={24} className="text-text-tertiary" />
          </div>
          <p>选择一个节点以编辑属性</p>
        </div>
      </div>
    )
  }

  const nodeType = (selectedNode.data.nodeType as string) || 'unknown'
  const def = getNodeDef(nodeType)

  return (
    <div className="w-72 h-full bg-panel border-l border-border flex flex-col">
      <div className="px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: def?.color || '#9ca3af' }}
          />
          <div>
            <h2 className="text-sm font-heading font-bold text-text-primary">{def?.label || '节点'}</h2>
            <p className="text-[11px] text-text-secondary leading-tight">{def?.description}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Common label edit */}
        <Field label="节点标签">
          <input
            type="text"
            value={(selectedNode.data.label as string) || def?.label || ''}
            onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
            className="input-base"
          />
        </Field>

        {/* Input nodes value */}
        {def?.category === 'input' && (
          <InputValueEditor
            nodeType={nodeType}
            value={selectedNode.data.value}
            onChange={(value) => updateNodeData(selectedNode.id, { value })}
          />
        )}

        {/* AI nodes config */}
        {def?.category === 'ai' && (
          <AIConfigEditor
            data={selectedNode.data}
            onChange={(data) => updateNodeData(selectedNode.id, data)}
          />
        )}

        {/* Output nodes config */}
        {def?.category === 'output' && (
          <OutputConfigEditor
            data={selectedNode.data}
            onChange={(data) => updateNodeData(selectedNode.id, data)}
          />
        )}

        {/* Comment */}
        {nodeType === 'comment' && (
          <Field label="注释内容">
            <textarea
              value={(selectedNode.data.value as string) || ''}
              onChange={(e) => updateNodeData(selectedNode.id, { value: e.target.value })}
              rows={6}
              className="input-base resize-none"
            />
          </Field>
        )}
      </div>

      {/* Preview for output nodes */}
      {(nodeType === 'storyboard_output' || nodeType === 'export_node') && (
        <ShotPreview nodeId={selectedNode.id} />
      )}

      <div className="p-3 border-t border-border">
        <button
          onClick={() => removeNode(selectedNode.id)}
          className="w-full py-2 text-xs font-semibold text-error bg-error/10 hover:bg-error/15 border border-error/20 rounded-lg transition-colors flex items-center justify-center gap-1.5"
        >
          <Trash2 size={14} />
          删除节点
        </button>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </label>
      {children}
    </div>
  )
}

function ShotPreview({ nodeId }: { nodeId: string }) {
  const { executionOutputs } = useWorkflowStore()
  const outputs = executionOutputs[nodeId]
  const shots = outputs?.shots as Shot[] | undefined

  if (!shots || shots.length === 0) {
    return (
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2 mb-2">
          <Eye size={14} className="text-text-secondary" />
          <h3 className="text-xs font-heading font-bold text-text-secondary">分镜预览</h3>
        </div>
        <p className="text-xs text-text-tertiary">运行工作流后在此查看分镜结果</p>
      </div>
    )
  }

  const totalDuration = shots.reduce((sum, s) => sum + (s.durationSeconds || 0), 0)

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 border-t border-border">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Eye size={14} className="text-text-secondary" />
          <h3 className="text-xs font-heading font-bold text-text-primary">分镜预览</h3>
        </div>
        <span className="text-[10px] text-text-secondary font-mono bg-surface px-2 py-0.5 rounded">
          {shots.length} 镜 / {formatDuration(totalDuration)}
        </span>
      </div>
      <div className="space-y-3">
        {shots.map((shot) => (
          <div
            key={shot.shotNumber}
            className="bg-surface border border-border rounded-lg p-3 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-accent">#{shot.shotNumber}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info font-medium">
                {shot.sceneType}
              </span>
              <span className="text-[10px] text-text-secondary font-mono">{shot.durationSeconds}s</span>
            </div>
            <p className="text-xs text-text-primary leading-relaxed">{shot.description}</p>
            {shot.narration && (
              <p className="text-[11px] text-text-secondary italic">旁白：{shot.narration}</p>
            )}
            {shot.dialogue && (
              <p className="text-[11px] text-text-secondary">对白：{shot.dialogue}</p>
            )}
            <p className="text-[10px] text-text-tertiary">运镜：{shot.cameraMovement}</p>
            {shot.soundEffect && (
              <p className="text-[10px] text-text-tertiary">音效：{shot.soundEffect}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function InputValueEditor({
  nodeType,
  value,
  onChange,
}: {
  nodeType: string
  value: unknown
  onChange: (value: string | number | string[]) => void
}) {
  if (nodeType === 'duration_input') {
    return (
      <Field label="时长（秒）">
        <input
          type="number"
          value={(value as number) || 60}
          onChange={(e) => onChange(Number(e.target.value))}
          className="input-base"
        />
      </Field>
    )
  }

  if (nodeType === 'reference_input') {
    const list = (value as string[]) || ['']
    return (
      <Field label="参考素材（每行一个）">
        <textarea
          value={list.join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n').filter(Boolean))}
          rows={4}
          className="input-base resize-none"
        />
      </Field>
    )
  }

  return (
    <Field label="值">
      <input
        type="text"
        value={(value as string) || ''}
        onChange={(e) => onChange(e.target.value)}
        className="input-base"
      />
    </Field>
  )
}

function AIConfigEditor({
  data,
  onChange,
}: {
  data: Record<string, unknown>
  onChange: (data: Record<string, unknown>) => void
}) {
  return (
    <div className="space-y-4">
      <Field label="模型 Provider">
        <select
          value={(data.provider as string) || 'default'}
          onChange={(e) => onChange({ provider: e.target.value })}
          className="input-base"
        >
          <option value="default">使用默认</option>
          <option value="deepseek">DeepSeek</option>
          <option value="openai">OpenAI</option>
          <option value="qwen">通义千问</option>
          <option value="kimi">Kimi</option>
          <option value="ollama">Ollama</option>
        </select>
      </Field>

      <Field label="Temperature">
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={(data.temperature as number) ?? 0.7}
          onChange={(e) => onChange({ temperature: Number(e.target.value) })}
          className="w-full accent-accent"
        />
        <div className="text-xs text-text-secondary text-right font-mono">
          {(data.temperature as number) ?? 0.7}
        </div>
      </Field>

      <Field label="Prompt 覆盖（可选）">
        <textarea
          value={(data.promptOverride as string) || ''}
          onChange={(e) => onChange({ promptOverride: e.target.value })}
          rows={4}
          placeholder="留空使用默认 prompt"
          className="input-base resize-none"
        />
      </Field>
    </div>
  )
}

function OutputConfigEditor({
  data,
  onChange,
}: {
  data: Record<string, unknown>
  onChange: (data: Record<string, unknown>) => void
}) {
  return (
    <div className="space-y-4">
      {data.nodeType === 'export_node' && (
        <>
          <Field label="导出格式">
            <select
              value={(data.format as string) || 'markdown'}
              onChange={(e) => onChange({ format: e.target.value })}
              className="input-base"
            >
              <option value="markdown">Markdown</option>
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
              <option value="canvas">JSON Canvas</option>
            </select>
          </Field>
          <Field label="文件名（不含扩展名）">
            <input
              type="text"
              value={(data.filename as string) || 'storyboard'}
              onChange={(e) => onChange({ filename: e.target.value })}
              className="input-base"
            />
          </Field>
        </>
      )}
    </div>
  )
}
