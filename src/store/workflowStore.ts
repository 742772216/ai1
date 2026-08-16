import { create } from 'zustand'
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type Connection,
  type XYPosition,
} from '@xyflow/react'
import type { NodeData, ExecutionState } from '../types'
import { generateId } from '../lib/utils'
import { getNodeDef } from '../nodes/nodeRegistry'

interface WorkflowSnapshot {
  nodes: Node<NodeData>[]
  edges: Edge[]
}

interface WorkflowState extends WorkflowSnapshot {
  selectedNodeId: string | null
  execution: ExecutionState
  workflowName: string
  past: WorkflowSnapshot[]
  future: WorkflowSnapshot[]
  executionOutputs: Record<string, Record<string, unknown>>

  // Node operations
  addNode: (type: string, position: XYPosition) => void
  updateNodeData: (id: string, data: Partial<NodeData>) => void
  removeNode: (id: string) => void
  setSelectedNode: (id: string | null) => void

  // Edge operations
  onNodesChange: (changes: Parameters<typeof applyNodeChanges>[0]) => void
  onEdgesChange: (changes: Parameters<typeof applyEdgeChanges>[0]) => void
  onConnect: (connection: Connection) => void

  // Workflow operations
  setWorkflowName: (name: string) => void
  loadWorkflow: (nodes: Node<NodeData>[], edges: Edge[]) => void
  resetWorkflow: () => void

  // History
  undo: () => void
  redo: () => void

  // Execution
  setExecution: (execution: ExecutionState) => void
  setExecutionOutputs: (outputs: Record<string, Record<string, unknown>>) => void
}

const MAX_HISTORY = 50

function pushPast(
  state: Pick<WorkflowState, 'nodes' | 'edges' | 'past'>,
): WorkflowSnapshot[] {
  const snapshot = { nodes: state.nodes, edges: state.edges }
  const past = [snapshot, ...state.past].slice(0, MAX_HISTORY)
  return past
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  execution: { status: 'idle' },
  workflowName: '未命名工作流',
  past: [],
  future: [],
  executionOutputs: {},

  addNode: (type, position) => {
    const def = getNodeDef(type)
    if (!def) return

    const id = generateId('node')
    const newNode: Node<NodeData> = {
      id,
      type: 'scriptNode',
      position,
      data: { label: def.label, nodeType: type },
    }

    set((state) => ({
      past: pushPast(state),
      future: [],
      nodes: [...state.nodes, newNode],
      selectedNodeId: id,
    }))
  },

  updateNodeData: (id, data) => {
    set((state) => ({
      past: pushPast(state),
      future: [],
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...data } } : node,
      ),
    }))
  },

  removeNode: (id) => {
    set((state) => ({
      past: pushPast(state),
      future: [],
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    }))
  },

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  onNodesChange: (changes) => {
    set((state) => {
      const hasSignificantChange = changes.some(
        (c) => c.type === 'remove' || c.type === 'position',
      )
      const newNodes = applyNodeChanges(changes, state.nodes)
      if (hasSignificantChange) {
        return {
          past: pushPast(state),
          future: [],
          nodes: newNodes,
        }
      }
      return { nodes: newNodes }
    })
  },

  onEdgesChange: (changes) => {
    set((state) => {
      const hasRemove = changes.some((c) => c.type === 'remove')
      const newEdges = applyEdgeChanges(changes, state.edges)
      if (hasRemove) {
        return {
          past: pushPast(state),
          future: [],
          edges: newEdges,
        }
      }
      return { edges: newEdges }
    })
  },

  onConnect: (connection) => {
    set((state) => ({
      past: pushPast(state),
      future: [],
      edges: addEdge({ ...connection, id: generateId('edge') }, state.edges),
    }))
  },

  setWorkflowName: (name) => set({ workflowName: name }),

  loadWorkflow: (nodes, edges) =>
    set((state) => ({
      past: pushPast(state),
      future: [],
      nodes,
      edges,
      selectedNodeId: null,
    })),

  resetWorkflow: () =>
    set((state) => ({
      past: pushPast(state),
      future: [],
      nodes: [],
      edges: [],
      selectedNodeId: null,
      workflowName: '未命名工作流',
      execution: { status: 'idle' },
    })),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state
      const [previous, ...rest] = state.past
      return {
        past: rest,
        future: [{ nodes: state.nodes, edges: state.edges }, ...state.future],
        nodes: previous.nodes,
        edges: previous.edges,
      }
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state
      const [next, ...rest] = state.future
      return {
        past: [{ nodes: state.nodes, edges: state.edges }, ...state.past],
        future: rest,
        nodes: next.nodes,
        edges: next.edges,
      }
    }),

  setExecution: (execution) => set({ execution }),
  setExecutionOutputs: (outputs) => set({ executionOutputs: outputs }),
}))
