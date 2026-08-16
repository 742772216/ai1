import type { Shot } from '../models/storyboard'

export function shotsToCSV(shots: Shot[]): string {
  const headers = [
    '镜号',
    '景别',
    '画面描述',
    '对白',
    '旁白',
    '时长(秒)',
    '运镜',
    '音效',
    '配乐',
    '备注',
  ]

  const rows = shots.map((shot) => [
    shot.shotNumber,
    shot.sceneType,
    shot.description,
    shot.dialogue || '',
    shot.narration || '',
    shot.durationSeconds,
    shot.cameraMovement,
    shot.soundEffect || '',
    shot.music || '',
    shot.notes || '',
  ])

  return [headers, ...rows].map((row) => row.map(escapeCSV).join(',')).join('\n')
}

function escapeCSV(value: string | number): string {
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}
