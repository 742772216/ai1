import { useEffect, useState } from 'react'
import { fetchConfig, updateConfig, type ProviderConfig } from '../../ai/modelAdapter'
import { cn } from '../../lib/utils'
import { X, Save, Loader2, Cpu } from 'lucide-react'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [config, setConfig] = useState<ProviderConfig>({
    defaultProvider: 'deepseek',
    providers: {},
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setLoading(true)
    fetchConfig()
      .then((c) => setConfig(c))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [open])

  const providers = [
    { id: 'openai', name: 'OpenAI', model: 'gpt-4o' },
    { id: 'deepseek', name: 'DeepSeek', model: 'deepseek-chat' },
    { id: 'qwen', name: '通义千问', model: 'qwen-max' },
    { id: 'kimi', name: 'Kimi', model: 'moonshot-v1-8k' },
    { id: 'ollama', name: 'Ollama', model: 'llama3.1' },
  ]

  const updateProvider = (id: string, key: keyof ProviderConfig['providers'][string], value: string) => {
    setConfig((prev) => ({
      ...prev,
      providers: {
        ...prev.providers,
        [id]: {
          ...prev.providers[id],
          [key]: value,
        },
      },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      await updateConfig(config)
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[85vh] overflow-auto bg-panel rounded-2xl border border-border shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <Cpu size={18} className="text-accent" />
            <h2 className="text-base font-heading font-bold text-text-primary">AI 模型配置</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-hover transition-colors">
            <X size={18} className="text-text-secondary" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {loading && (
            <div className="flex items-center justify-center py-8 text-text-secondary">
              <Loader2 className="animate-spin mr-2" size={18} />
              加载中...
            </div>
          )}

          {!loading && error && (
            <div className="p-3 rounded-lg bg-error/10 text-error text-sm border border-error/20">{error}</div>
          )}

          {!loading && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-text-secondary">默认模型</label>
                <select
                  value={config.defaultProvider}
                  onChange={(e) => setConfig({ ...config, defaultProvider: e.target.value })}
                  className="input-base"
                >
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {providers.map((p) => {
                const cfg = config.providers[p.id] || { apiKey: '', baseURL: '', defaultModel: p.model }
                return (
                  <div key={p.id} className="p-3.5 rounded-xl bg-surface border border-border space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-heading font-bold text-text-primary">{p.name}</h3>
                      <span className="text-xs text-text-secondary font-mono bg-panel px-2 py-0.5 rounded">{p.model}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wide text-text-secondary mb-1">API Key</label>
                        <input
                          type="password"
                          value={cfg.apiKey}
                          onChange={(e) => updateProvider(p.id, 'apiKey', e.target.value)}
                          placeholder={p.id === 'ollama' ? 'ollama' : `sk-...`}
                          className="input-base"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wide text-text-secondary mb-1">Base URL</label>
                        <input
                          type="text"
                          value={cfg.baseURL}
                          onChange={(e) => updateProvider(p.id, 'baseURL', e.target.value)}
                          placeholder="https://..."
                          className="input-base"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wide text-text-secondary mb-1">默认模型</label>
                        <input
                          type="text"
                          value={cfg.defaultModel}
                          onChange={(e) => updateProvider(p.id, 'defaultModel', e.target.value)}
                          placeholder={p.model}
                          className="input-base"
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 p-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-surface-hover rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-bold text-black bg-accent rounded-lg hover:bg-accent-hover transition-colors shadow-sm',
              saving && 'opacity-70 cursor-not-allowed',
            )}
          >
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
