export interface OutlineAct {
  actNumber: number
  title: string
  keyPoints: string[]
  durationSeconds: number
}

export interface Outline {
  title: string
  theme: string
  totalDurationSeconds: number
  acts: OutlineAct[]
}

export type SceneType = '远景' | '全景' | '中景' | '近景' | '特写' | '微距'

export interface Shot {
  shotNumber: number
  sceneType: SceneType
  description: string
  dialogue?: string
  narration?: string
  durationSeconds: number
  cameraMovement: string
  soundEffect?: string
  music?: string
  notes?: string
}

export interface StoryboardMetadata {
  title: string
  topic: string
  style: string
  durationSeconds: number
  audience: string
  createdAt: string
  model: string
}

export interface Storyboard {
  version: '1.0'
  metadata: StoryboardMetadata
  outline: Outline
  shots: Shot[]
}
