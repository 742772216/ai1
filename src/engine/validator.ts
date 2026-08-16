import type { Connection, Edge, Node } from '@xyflow/react'
import type { NodeData, PortType } from '../types'
import { getNodeDef } from '../nodes/nodeRegistry'

export function isPortTypeCompatible(sourceType: PortType, targetType: PortType): boolean {
  if (sourceType === targetType) return true
  // string 与 text 可互通
  if (
    (sourceType === 'string' && targetType === 'text') ||
    (sourceType === 'text' && targetType === 'string')
  ) {
    return true
  }
  return false
}

export function hasCycle(nodes: Node<NodeData>[], edges: Edge[]): boolean {
  const adj = new Map<string, string[]>()
  for (const node of nodes) {
    adj.set(node.id, [])
  }
  for (const edge of edges) {
    adj.get(edge.source)?.push(edge.target)
  }

  const visited = new Set<string>()
  const recStack = new Set<string>()

  function dfs(nodeId: string): boolean {
    visited.add(nodeId)
    recStack.add(nodeId)

    for (const neighbor of adj.get(nodeId) || []) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true
      } else if (recStack.has(neighbor)) {
        return true
      }
    }

    recStack.delete(nodeId)
    return false
  }

  for (const nodeId of adj.keys()) {
    if (!visited.has(nodeId)) {
      if (dfs(nodeId)) return true
    }
  }

  return false
}

export function isValidConnection(
  connection: Connection | Edge,
  nodes: Node<NodeData>[],
  edges: Edge[],
): boolean {
  const { source, sourceHandle, target, targetHandle } = connection
  if (!source || !target || !sourceHandle || !targetHandle) return false
  if (source === target) return false

  const sourceNode = nodes.find((n) => n.id === source)
  const targetNode = nodes.find((n) => n.id === target)
  if (!sourceNode || !targetNode) return false

  const sourceDef = getNodeDef(sourceNode.data.nodeType as string)
  const targetDef = getNodeDef(targetNode.data.nodeType as string)
  if (!sourceDef || !targetDef) return false

  const outputPort = sourceDef.outputs.find((p) => p.id === sourceHandle)
  const inputPort = targetDef.inputs.find((p) => p.id === targetHandle)
  if (!outputPort || !inputPort) return false

  // 类型匹配
  if (!isPortTypeCompatible(outputPort.type, inputPort.type)) return false

  // 输入端口单连接限制
  const existingInputEdge = edges.find(
    (e) => e.target === target && e.targetHandle === targetHandle,
  )
  if (existingInputEdge) return false

  // DAG 校验：临时添加这条边，检查是否成环
  const tempEdge: Edge = {
    id: `temp_${source}_${target}`,
    source,
    target,
    sourceHandle,
    targetHandle,
  }
  if (hasCycle(nodes, [...edges, tempEdge])) return false

  return true
}
