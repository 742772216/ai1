import type { Node, Edge } from '@xyflow/react'

export type PortType = 'string' | 'number' | 'string[]' | 'outline' | 'shots' | 'text' | 'boolean'

export type NodeCategory = 'input' | 'ai' | 'output' | 'utility'

export interface PortDef {
  id: string
  label: string
  type: PortType
  required?: boolean
}

export interface NodeDef {
  id: string
  category: NodeCategory
  label: string
  description: string
  inputs: PortDef[]
  outputs: PortDef[]
  color: string
  icon?: string
}

export interface InputNodeData {
  value: string | number | string[]
}

export interface AINodeData {
  provider?: string
  model?: string
  temperature?: number
  promptOverride?: string
}

export interface OutputNodeData {
  format?: 'markdown' | 'json' | 'csv' | 'canvas'
  filename?: string
}

export type NodeData = Record<string, unknown>

export interface WorkflowFile {
  version: '1.0'
  name: string
  nodes: Node<NodeData>[]
  edges: Edge[]
  viewport?: { x: number; y: number; zoom: number }
  createdAt: string
  updatedAt: string
}

export type ExecutionStatus = 'idle' | 'running' | 'success' | 'error'

export interface ExecutionState {
  status: ExecutionStatus
  nodeId?: string
  message?: string
  progress?: number
}
