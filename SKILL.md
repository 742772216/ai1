# video-script-agent

一个 WorkBuddy Skill，提供类似 ComfyUI 的节点式无限画布，用于 AI 生成、编辑和导出视频分镜脚本。

## 触发方式

- "打开视频脚本工坊"
- "帮我生成视频分镜"
- "启动视频脚本 agent"
- "video script agent"

## 快速开始

1. 确保已安装 Node.js 和 Python。
2. 运行启动脚本：
   ```bash
   python scripts/launch.py
   ```
3. 浏览器会自动打开 `http://localhost:5173`。

## 依赖安装

前端依赖：
```bash
npm install
```

Python 依赖：
```bash
pip install -r scripts/requirements.txt
```

## 模型配置

首次启动后，在设置面板中配置模型 API Key，或设置环境变量：

- `OPENAI_API_KEY`
- `DEEPSEEK_API_KEY`
- `QWEN_API_KEY`
- `KIMI_API_KEY`

Ollama 无需 API Key，默认地址为 `http://localhost:11434`。

## 典型工作流

1. 拖拽「主题输入」「风格输入」「时长输入」「受众输入」到画布。
2. 添加「大纲生成」AI 节点，连接上述输入。
3. 添加「分镜生成」AI 节点，连接大纲生成节点的输出。
4. 添加「分镜预览」或「导出文件」节点，查看结果或导出 Markdown / JSON / CSV。
5. 点击顶部「运行」按钮执行工作流。

## 快捷键

| 快捷键 | 功能 |
| --- | --- |
| `Ctrl/Cmd + S` | 保存工作流 |
| `Ctrl/Cmd + O` | 打开工作流 |
| `Ctrl/Cmd + Z` | 撤销 |
| `Ctrl/Cmd + Shift + Z` / `Ctrl/Cmd + Y` | 重做 |
| 拖拽节点到画布 | 添加节点 |

## 工作流文件格式

保存的工作流为 `.vsa.json`，结构如下：

```json
{
  "name": "工作流名称",
  "nodes": [...],
  "edges": [...]
}
```

## 目录说明

- `src/`：前端 React 应用源码
- `scripts/`：启动、构建、AI 调用的 Python 脚本
- `references/`：节点类型、模型配置、分镜字段参考文档
- `public/samples/`：示例工作流（启动后可通过浏览器访问）
