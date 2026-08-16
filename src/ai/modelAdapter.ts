import type { Outline, Shot } from '../models/storyboard'

const API_BASE = 'http://localhost:8000'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ChatOptions {
  provider?: string
  model?: string
  temperature?: number
  maxTokens?: number
}

export interface ProviderConfig {
  defaultProvider: string
  providers: Record<string, {
    apiKey: string
    baseURL: string
    defaultModel: string
  }>
}

export async function fetchConfig(): Promise<ProviderConfig> {
  const res = await fetch(`${API_BASE}/api/providers`)
  if (!res.ok) throw new Error('Failed to fetch provider config')
  return res.json()
}

export async function updateConfig(config: ProviderConfig): Promise<void> {
  const res = await fetch(`${API_BASE}/api/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })
  if (!res.ok) throw new Error('Failed to update config')
}

export async function chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<string> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: options.provider,
      model: options.model,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 4096,
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Chat failed')
  }
  const data = await res.json()
  return data.content
}

export interface OutlineParams {
  provider?: string
  model?: string
  topic: string
  style: string
  duration: number
  audience?: string
  references?: string[]
}

export async function generateOutline(params: OutlineParams): Promise<Outline> {
  const res = await fetch(`${API_BASE}/api/outline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: params.provider,
      model: params.model,
      topic: params.topic,
      style: params.style,
      duration: params.duration,
      audience: params.audience || '',
      references: params.references || [],
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Outline generation failed')
  }
  return res.json()
}

export interface StoryboardParams {
  provider?: string
  model?: string
  outline: Outline
  style?: string
  duration?: number
}

export async function generateStoryboard(params: StoryboardParams): Promise<Shot[]> {
  const res = await fetch(`${API_BASE}/api/storyboard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: params.provider,
      model: params.model,
      outline: params.outline,
      style: params.style || '',
      duration: params.duration || 0,
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Storyboard generation failed')
  }
  const data = await res.json()
  return data.shots || []
}

export interface PolishParams {
  provider?: string
  model?: string
  text: string
  style?: string
}

export async function polishText(params: PolishParams): Promise<string> {
  const res = await fetch(`${API_BASE}/api/polish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: params.provider,
      model: params.model,
      text: params.text,
      style: params.style || '',
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Polish failed')
  }
  const data = await res.json()
  return data.text
}

export interface TitleParams {
  provider?: string
  model?: string
  topic: string
  style?: string
}

export async function generateTitles(params: TitleParams): Promise<string[]> {
  const res = await fetch(`${API_BASE}/api/titles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: params.provider,
      model: params.model,
      topic: params.topic,
      style: params.style || '',
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Title generation failed')
  }
  const data = await res.json()
  return data.titles || []
}
