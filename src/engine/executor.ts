import type { Edge, Node } from '@xyflow/react'
import type { NodeData, NodeDef } from '../types'
import { getNodeDef } from '../nodes/nodeRegistry'
import { topologicalSort } from './topology'
import { generateOutline, generateStoryboard, polishText, generateTitles } from '../ai/modelAdapter'
import type { Outline, Shot } from '../models/storyboard'

export interface ExecutionResult {
  success: boolean
  message: string
  outputs: Record<string, Record<string, unknown>>
}

export async function executeWorkflow(
  nodes: Node<NodeData>[],
  edges: Edge[],
  onProgress?: (nodeId: string, status: 'running' | 'success' | 'error', message?: string) => void,
): Promise<ExecutionResult> {
  if (nodes.length === 0) {
    return { success: false, message: '画布为空', outputs: {} }
  }

  const order = topologicalSort(nodes, edges)
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const nodeOutputs = new Map<string, Record<string, unknown>>()

  for (const nodeId of order) {
    const node = nodeMap.get(nodeId)!
    const nodeType = node.data.nodeType as string
    const def = getNodeDef(nodeType)

    if (!def) {
      onProgress?.(nodeId, 'error', `未知节点类型: ${nodeType}`)
      continue
    }

    onProgress?.(nodeId, 'running', `正在执行 ${def.label}`)

    try {
      const inputs = gatherInputs(nodeId, edges, nodeOutputs)
      const outputs = await executeNode(node, def, inputs)
      nodeOutputs.set(nodeId, outputs)
      onProgress?.(nodeId, 'success', `${def.label} 完成`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      onProgress?.(nodeId, 'error', msg)
      return { success: false, message: `节点 ${def.label} 执行失败: ${msg}`, outputs: {} }
    }
  }

  return { success: true, message: '工作流执行完成', outputs: Object.fromEntries(nodeOutputs) }
}

function gatherInputs(
  nodeId: string,
  edges: Edge[],
  nodeOutputs: Map<string, Record<string, unknown>>,
): Record<string, unknown> {
  const inputs: Record<string, unknown> = {}
  for (const edge of edges) {
    if (edge.target === nodeId) {
      const sourceOutputs = nodeOutputs.get(edge.source)
      if (sourceOutputs && edge.sourceHandle) {
        inputs[edge.targetHandle as string] = sourceOutputs[edge.sourceHandle]
      }
    }
  }
  return inputs
}

async function executeNode(
  node: Node<NodeData>,
  def: NodeDef,
  inputs: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const nodeType = node.data.nodeType as string
  const provider = (node.data.provider as string) || undefined
  const model = (node.data.model as string) || undefined

  // Input nodes emit their configured value
  if (def.category === 'input') {
    const value = node.data.value
    const portId = def.outputs[0]?.id
    if (!portId) return {}
    return { [portId]: value }
  }

  // Utility nodes
  if (nodeType === 'merge') {
    return { merged: Object.values(inputs).join('\n') }
  }
  if (nodeType === 'comment') {
    return {}
  }

  // AI nodes
  if (nodeType === 'outline_generator') {
    const outline = await generateOutline({
      provider,
      model,
      topic: String(inputs.topic || ''),
      style: String(inputs.style || '通用'),
      duration: Number(inputs.duration || 60),
      audience: String(inputs.audience || ''),
      references: Array.isArray(inputs.references) ? (inputs.references as string[]) : [],
    })
    return { outline }
  }

  if (nodeType === 'storyboard_generator') {
    const outline = inputs.outline as Outline
    const shots = await generateStoryboard({
      provider,
      model,
      outline,
      style: String(inputs.style || ''),
      duration: Number(inputs.duration || 0),
    })
    return { shots }
  }

  if (nodeType === 'polish_node') {
    const text = await polishText({
      provider,
      model,
      text: String(inputs.text || ''),
      style: String(inputs.style || ''),
    })
    return { text }
  }

  if (nodeType === 'title_generator') {
    const titles = await generateTitles({
      provider,
      model,
      topic: String(inputs.topic || ''),
      style: String(inputs.style || ''),
    })
    return { titles }
  }

  if (nodeType === 'duration_check') {
    const shots = (inputs.shots as Shot[]) || []
    const targetDuration = Number(inputs.duration || 0)
    const total = shots.reduce((sum, s) => sum + (s.durationSeconds || 0), 0)
    const valid = targetDuration > 0 ? Math.abs(total - targetDuration) <= targetDuration * 0.05 : true
    const suggestions = valid
      ? '时长分配合理。'
      : `总时长 ${total}s 与目标 ${targetDuration}s 偏差较大，建议调整各镜头时长。`
    return { result: { valid, total, suggestions } }
  }

  // Output nodes
  if (nodeType === 'storyboard_output') {
    return { shots: inputs.shots }
  }
  if (nodeType === 'export_node') {
    return { shots: inputs.shots, outline: inputs.outline }
  }

  return {}
}
