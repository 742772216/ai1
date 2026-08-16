import type { NodeDef } from '../types'

export const NODE_COLORS: Record<NodeDef['category'], string> = {
  input: '#3B82F6',
  ai: '#8B5CF6',
  output: '#10B981',
  utility: '#6B7280',
}

export const NODE_DEFINITIONS: NodeDef[] = [
  {
    id: 'topic_input',
    category: 'input',
    label: '主题输入',
    description: '输入视频主题或核心创意',
    inputs: [],
    outputs: [{ id: 'topic', label: '主题', type: 'string' }],
    color: NODE_COLORS.input,
  },
  {
    id: 'style_input',
    category: 'input',
    label: '风格输入',
    description: '选择视频风格：vlog、剧情、广告、纪录、知识讲解等',
    inputs: [],
    outputs: [{ id: 'style', label: '风格', type: 'string' }],
    color: NODE_COLORS.input,
  },
  {
    id: 'duration_input',
    category: 'input',
    label: '时长输入',
    description: '设置视频总时长（秒）',
    inputs: [],
    outputs: [{ id: 'duration', label: '时长(秒)', type: 'number' }],
    color: NODE_COLORS.input,
  },
  {
    id: 'audience_input',
    category: 'input',
    label: '受众输入',
    description: '描述目标观众群体',
    inputs: [],
    outputs: [{ id: 'audience', label: '受众', type: 'string' }],
    color: NODE_COLORS.input,
  },
  {
    id: 'reference_input',
    category: 'input',
    label: '参考输入',
    description: '参考素材、链接或文档',
    inputs: [],
    outputs: [{ id: 'references', label: '参考', type: 'string[]' }],
    color: NODE_COLORS.input,
  },
  {
    id: 'outline_generator',
    category: 'ai',
    label: '大纲生成',
    description: '根据主题、风格、时长和受众生成视频大纲',
    inputs: [
      { id: 'topic', label: '主题', type: 'string', required: true },
      { id: 'style', label: '风格', type: 'string', required: true },
      { id: 'duration', label: '时长(秒)', type: 'number', required: true },
      { id: 'audience', label: '受众', type: 'string' },
      { id: 'references', label: '参考', type: 'string[]' },
    ],
    outputs: [{ id: 'outline', label: '大纲', type: 'outline' }],
    color: NODE_COLORS.ai,
  },
  {
    id: 'storyboard_generator',
    category: 'ai',
    label: '分镜生成',
    description: '根据大纲生成详细分镜脚本',
    inputs: [
      { id: 'outline', label: '大纲', type: 'outline', required: true },
      { id: 'style', label: '风格', type: 'string' },
      { id: 'duration', label: '时长(秒)', type: 'number' },
    ],
    outputs: [{ id: 'shots', label: '分镜', type: 'shots' }],
    color: NODE_COLORS.ai,
  },
  {
    id: 'polish_node',
    category: 'ai',
    label: '文本润色',
    description: '润色或改写输入文本',
    inputs: [
      { id: 'text', label: '文本', type: 'text', required: true },
      { id: 'style', label: '风格', type: 'string' },
    ],
    outputs: [{ id: 'text', label: '润色后文本', type: 'text' }],
    color: NODE_COLORS.ai,
  },
  {
    id: 'duration_check',
    category: 'ai',
    label: '时长校验',
    description: '校验分镜总时长是否匹配目标时长',
    inputs: [
      { id: 'shots', label: '分镜', type: 'shots', required: true },
      { id: 'duration', label: '目标时长', type: 'number', required: true },
    ],
    outputs: [{ id: 'result', label: '校验结果', type: 'text' }],
    color: NODE_COLORS.ai,
  },
  {
    id: 'title_generator',
    category: 'ai',
    label: '标题生成',
    description: '根据主题和风格生成多个标题建议',
    inputs: [
      { id: 'topic', label: '主题', type: 'string', required: true },
      { id: 'style', label: '风格', type: 'string' },
    ],
    outputs: [{ id: 'titles', label: '标题列表', type: 'string[]' }],
    color: NODE_COLORS.ai,
  },
  {
    id: 'storyboard_output',
    category: 'output',
    label: '分镜预览',
    description: '可视化预览生成的分镜脚本',
    inputs: [{ id: 'shots', label: '分镜', type: 'shots', required: true }],
    outputs: [],
    color: NODE_COLORS.output,
  },
  {
    id: 'export_node',
    category: 'output',
    label: '导出文件',
    description: '将分镜导出为 Markdown / JSON / CSV',
    inputs: [
      { id: 'shots', label: '分镜', type: 'shots', required: true },
      { id: 'outline', label: '大纲', type: 'outline' },
    ],
    outputs: [],
    color: NODE_COLORS.output,
  },
  {
    id: 'merge',
    category: 'utility',
    label: '合并',
    description: '将多个输入合并为一个对象',
    inputs: [
      { id: 'a', label: 'A', type: 'string' },
      { id: 'b', label: 'B', type: 'string' },
    ],
    outputs: [{ id: 'merged', label: '合并结果', type: 'text' }],
    color: NODE_COLORS.utility,
  },
  {
    id: 'comment',
    category: 'utility',
    label: '注释',
    description: '添加说明注释',
    inputs: [],
    outputs: [],
    color: NODE_COLORS.utility,
  },
]

export const NODE_DEF_MAP = new Map(NODE_DEFINITIONS.map((d) => [d.id, d]))

export function getNodeDef(id: string): NodeDef | undefined {
  return NODE_DEF_MAP.get(id)
}
