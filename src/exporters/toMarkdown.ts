import type { Storyboard } from '../models/storyboard'

export function storyboardToMarkdown(storyboard: Storyboard): string {
  const { metadata, outline, shots } = storyboard
  const lines: string[] = []

  lines.push(`# ${metadata.title || '视频分镜脚本'}`)
  lines.push('')
  lines.push(`- **主题**：${metadata.topic}`)
  lines.push(`- **风格**：${metadata.style}`)
  lines.push(`- **目标时长**：${formatTime(metadata.durationSeconds)}`)
  lines.push(`- **目标受众**：${metadata.audience}`)
  lines.push(`- **生成模型**：${metadata.model}`)
  lines.push(`- **生成时间**：${metadata.createdAt}`)
  lines.push('')

  if (outline) {
    lines.push('## 大纲')
    lines.push('')
    lines.push(`**${outline.title}** — ${outline.theme}`)
    lines.push('')
    for (const act of outline.acts) {
      lines.push(`### ${act.actNumber}. ${act.title}（${formatTime(act.durationSeconds)}）`)
      for (const point of act.keyPoints) {
        lines.push(`- ${point}`)
      }
      lines.push('')
    }
  }

  lines.push('## 分镜表')
  lines.push('')
  lines.push('| 镜号 | 景别 | 时长 | 画面描述 | 运镜 | 旁白/对白 | 音效 | 备注 |')
  lines.push('|------|------|------|----------|------|-----------|------|------|')

  for (const shot of shots) {
    const narration = shot.narration ? `旁：${shot.narration}` : ''
    const dialogue = shot.dialogue ? `白：${shot.dialogue}` : ''
    const audio = [narration, dialogue].filter(Boolean).join('；')
    lines.push(
      `| ${shot.shotNumber} | ${shot.sceneType} | ${shot.durationSeconds}s | ${shot.description} | ${shot.cameraMovement} | ${audio} | ${shot.soundEffect || ''} | ${shot.notes || ''} |`,
    )
  }

  lines.push('')
  lines.push('## 拍摄建议')
  lines.push('')
  lines.push(`总镜头数：${shots.length}，总时长：${formatTime(shots.reduce((sum, s) => sum + s.durationSeconds, 0))}。`)
  lines.push('')

  return lines.join('\n')
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}分${s}秒`
}
