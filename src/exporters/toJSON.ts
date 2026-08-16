import type { Storyboard } from '../models/storyboard'

export function storyboardToJSON(storyboard: Storyboard): string {
  return JSON.stringify(storyboard, null, 2)
}
