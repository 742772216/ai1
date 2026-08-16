import type { Node, Edge } from '@xyflow/react'
import type { NodeData, WorkflowFile } from '../types'

export function buildWorkflowFile(
  name: string,
  nodes: Node<NodeData>[],
  edges: Edge[],
  viewport?: { x: number; y: number; zoom: number },
): WorkflowFile {
  return {
    version: '1.0',
    name,
    nodes,
    edges,
    viewport,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export function downloadWorkflowFile(file: WorkflowFile): void {
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${file.name || 'workflow'}.vsa.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function readWorkflowFile(file: File): Promise<WorkflowFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string) as WorkflowFile
        if (data.version !== '1.0') {
          throw new Error('Unsupported workflow version')
        }
        resolve(data)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })
}

export function saveToLocalStorage(name: string, workflow: WorkflowFile): void {
  const key = `vsa_workflow_${name}`
  localStorage.setItem(key, JSON.stringify(workflow))
}

export function loadFromLocalStorage(name: string): WorkflowFile | null {
  const key = `vsa_workflow_${name}`
  const raw = localStorage.getItem(key)
  if (!raw) return null
  try {
    return JSON.parse(raw) as WorkflowFile
  } catch {
    return null
  }
}

export function listLocalStorageWorkflows(): string[] {
  const names: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key?.startsWith('vsa_workflow_')) {
      names.push(key.replace('vsa_workflow_', ''))
    }
  }
  return names
}
