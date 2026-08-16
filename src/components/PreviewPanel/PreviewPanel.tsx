import { useWorkflowStore } from '../../store/workflowStore'
import type { Shot, Outline } from '../../models/storyboard'
import { Film, Clock, Mic, Music, MessageSquare, CheckCircle2, AlertCircle, LayoutList } from 'lucide-react'

export function PreviewPanel() {
  const { nodes, executionOutputs } = useWorkflowStore()

  const outputNodes = nodes.filter((n) => n.data.nodeType === 'storyboard_output' || n.data.nodeType === 'export_node')
  if (outputNodes.length === 0) {
    return (
      <div className="w-80 border-l border-border bg-panel flex flex-col">
        <div className="px-4 py-3.5 border-b border-border flex items-center gap-2">
          <LayoutList size={16} className="text-accent" />
          <h3 className="text-sm font-heading font-bold text-text-primary">输出预览</h3>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-sm text-text-secondary text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-surface flex items-center justify-center">
            <LayoutList size={24} className="text-text-tertiary" />
          </div>
          <p>
            添加「分镜输出」或「导出」节点
            <br />
            运行后即可在此处预览结果
          </p>
        </div>
      </div>
    )
  }

  const renderShot = (shot: Shot, idx: number) => (
    <div key={idx} className="p-3.5 rounded-xl bg-surface border border-border space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center justify-center w-6 h-6 text-xs font-bold rounded-lg bg-accent/10 text-accent">
            {shot.shotNumber || idx + 1}
          </span>
          <span className="text-xs font-semibold text-text-primary">{shot.sceneType || '中景'}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-text-secondary font-mono bg-panel px-1.5 py-0.5 rounded">
          <Clock size={11} />
          {shot.durationSeconds || 0}s
        </div>
      </div>
      <p className="text-sm text-text-primary leading-relaxed">{shot.description}</p>
      {shot.dialogue && (
        <div className="flex items-start gap-2 text-sm">
          <MessageSquare size={14} className="mt-0.5 text-info" />
          <span className="text-text-primary">{shot.dialogue}</span>
        </div>
      )}
      {shot.narration && (
        <div className="flex items-start gap-2 text-sm">
          <Mic size={14} className="mt-0.5 text-warning" />
          <span className="text-text-primary">{shot.narration}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        {shot.cameraMovement && (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-surface-hover text-text-secondary border border-border">
            <Film size={10} />
            {shot.cameraMovement}
          </span>
        )}
        {shot.soundEffect && (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-surface-hover text-text-secondary border border-border">
            音效 {shot.soundEffect}
          </span>
        )}
        {shot.music && (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-surface-hover text-text-secondary border border-border">
            <Music size={10} />
            {shot.music}
          </span>
        )}
      </div>
      {shot.notes && <p className="text-xs text-text-tertiary">备注: {shot.notes}</p>}
    </div>
  )

  return (
    <div className="w-80 border-l border-border bg-panel flex flex-col">
      <div className="px-4 py-3.5 border-b border-border flex items-center gap-2">
        <LayoutList size={16} className="text-accent" />
        <h3 className="text-sm font-heading font-bold text-text-primary">输出预览</h3>
      </div>
      <div className="flex-1 overflow-auto p-3.5 space-y-5">
        {outputNodes.map((node) => {
          const outputs = executionOutputs[node.id]
          const shots = (outputs?.shots as Shot[]) || []
          const outline = (outputs?.outline as Outline) || null
          const durationCheck = outputs?.result as { valid?: boolean; total?: number; suggestions?: string } | undefined

          return (
            <div key={node.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-heading font-bold text-text-secondary uppercase tracking-wider">{node.data.label as string}</h4>
                {durationCheck && (
                  <span className="flex items-center gap-1 text-xs">
                    {durationCheck.valid ? (
                      <>
                        <CheckCircle2 size={12} className="text-success" />
                        <span className="text-success font-medium">OK</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle size={12} className="text-warning" />
                        <span className="text-warning font-medium">{durationCheck.total}s</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {outline && outline.acts && (
                <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2.5">
                  <h5 className="text-sm font-heading font-bold text-text-primary">{outline.title}</h5>
                  <p className="text-xs text-text-secondary">主题: {outline.theme}</p>
                  {outline.acts.map((act, i) => (
                    <div key={i} className="text-xs border-l-2 border-accent/50 pl-2.5 py-0.5">
                      <div className="font-semibold text-text-primary">{act.title}</div>
                      <div className="text-text-secondary font-mono">{act.durationSeconds}s</div>
                      <ul className="mt-1 list-disc list-inside text-text-secondary">
                        {act.keyPoints.map((kp, j) => (
                          <li key={j}>{kp}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {shots.length > 0 && <div className="space-y-3">{shots.map((s, i) => renderShot(s, i))}</div>}

              {shots.length === 0 && !outline && (
                <div className="text-xs text-text-tertiary">该节点暂无输出，点击运行后查看。</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
