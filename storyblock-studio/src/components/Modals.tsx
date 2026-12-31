import type { ApiSettings, EngineKind } from '../types'
import { API_PRESETS } from '../lib/storage'
import { WEBLLM_MODELS, detectWebGPU } from '../engine/webllm'

export { ExportModal } from './ExportModal'

const ENGINE_TABS: { id: EngineKind; label: string }[] = [
  { id: 'studio', label: '极速共创' },
  { id: 'webllm', label: '本地 WebLLM' },
  { id: 'api', label: '自定义 API' },
]

type EngineProps = {
  open: boolean
  engine: EngineKind
  tab: EngineKind
  api: ApiSettings
  webllmModel: string
  loadedModel: string | null
  progressText: string
  progress: number
  loading: boolean
  onClose: () => void
  onTab: (tab: EngineKind) => void
  onActivate: (engine: EngineKind) => void
  onApi: (api: ApiSettings) => void
  onModel: (model: string) => void
  onLoad: () => void
  onUnload: () => void
}

export function EngineModal({
  open,
  engine,
  tab,
  api,
  webllmModel,
  loadedModel,
  progressText,
  progress,
  loading,
  onClose,
  onTab,
  onActivate,
  onApi,
  onModel,
  onLoad,
  onUnload,
}: EngineProps) {
  if (!open) return null
  const gpu = detectWebGPU()
  const active = engine === tab
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4">
      <div className="scroll-thin max-h-[90vh] w-full max-w-2xl overflow-auto rounded-3xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="serif text-2xl">引擎设置</h3>
          <button onClick={onClose}>关闭</button>
        </div>

        <div className="mb-4 flex rounded-full border border-[#e7e5e4] bg-[#faf9f6] p-1">
          {ENGINE_TABS.map((item) => (
            <button
              key={item.id}
              className={`flex-1 whitespace-nowrap rounded-full px-2 py-1.5 text-xs sm:px-3 sm:text-sm ${tab === item.id ? 'bg-[#1c1917] text-white' : 'text-[#57534e]'}`}
              onClick={() => onTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'studio' && (
          <section data-engine-panel="studio" className="rounded-2xl border border-[#e7e5e4] p-4">
            <div className="text-sm font-semibold">极速共创引擎 · 内置零等待</div>
            <p className="mt-2 text-sm leading-6 text-[#57534e]">
              根据当前人物姓名、性格、秘密、结构节点、注入伏笔和分支指令即时成稿。打开即可演示，不需要下载模型，也不需要填写密钥。
            </p>
            <ul className="mt-3 space-y-1.5 text-sm leading-6 text-[#44403c]">
              <li>适合面试演示：点一次「生成开篇」就能看到成稿和分支。</li>
              <li>适合没有 WebGPU 的设备，生成过程零等待。</li>
              <li>会读取左侧积木和你指定的下一幕剧情，而不是空白对话框。</li>
            </ul>
            <p className="mt-3 text-sm text-[#0f766e]">{active ? '当前正在使用极速共创引擎。' : '当前尚未切换到极速共创引擎。'}</p>
            {!active && (
              <button className="mt-3 rounded-full bg-[#1c1917] px-4 py-2 text-sm text-white" onClick={() => onActivate('studio')}>
                切换到此引擎
              </button>
            )}
          </section>
        )}

        {tab === 'webllm' && (
          <section data-engine-panel="webllm" className="rounded-2xl border border-[#e7e5e4] p-4">
            <div className="text-sm font-semibold">浏览器本地开源模型 · WebGPU · 免 API Key</div>
            <p className="mt-2 text-sm leading-6 text-[#57534e]">{gpu.detail}</p>
            <p className="mt-1 text-xs text-[#78716c]">{gpu.supported ? 'WebGPU 检测：可用' : 'WebGPU 检测：未就绪'}</p>
            <div className="mt-3 space-y-2">
              {WEBLLM_MODELS.map((model) => (
                <label key={model.id} className="flex items-center justify-between rounded-xl bg-[#faf9f6] px-3 py-2 text-sm">
                  <span>
                    <input
                      type="radio"
                      className="mr-2"
                      checked={webllmModel === model.id}
                      onChange={() => onModel(model.id)}
                    />
                    {model.label}
                  </span>
                  <span className="shrink-0 text-xs text-[#78716c]">{model.size}</span>
                </label>
              ))}
            </div>
            {(loading || progressText) && (
              <div className="mt-3">
                <div className="h-2 overflow-hidden rounded-full bg-[#f5f5f4]">
                  <div className="h-full bg-[#3d4f8f]" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="mt-1 text-xs text-[#78716c]">{progressText || '正在准备模型…'}</p>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                className="rounded-full bg-[#1c1917] px-3 py-1.5 text-sm text-white disabled:opacity-50"
                onClick={onLoad}
                disabled={!gpu.supported || loading}
              >
                加载所选模型
              </button>
              <button className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm" onClick={onUnload}>
                卸载模型
              </button>
              {!active && (
                <button
                  className="rounded-full border border-[#1c1917] px-3 py-1.5 text-sm disabled:opacity-50"
                  onClick={() => onActivate('webllm')}
                  disabled={!loadedModel}
                >
                  切换到此引擎
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-[#78716c]">
              当前已加载：{loadedModel ?? '无'} · {active ? '当前正在使用本地 WebLLM。' : '加载完成后可切换到此引擎。'}
            </p>
          </section>
        )}

        {tab === 'api' && (
          <section data-engine-panel="api" className="rounded-2xl border border-[#e7e5e4] p-4">
            <div className="text-sm font-semibold">自定义 API 引擎 · OpenAI 兼容接口</div>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              <label className="text-xs text-[#78716c]">
                服务商预设
                <select
                  className="mt-1 w-full rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm text-[#1c1917]"
                  value={api.preset}
                  onChange={(event) => {
                    const preset = event.target.value as ApiSettings['preset']
                    const next = API_PRESETS[preset]
                    onApi({ ...api, preset, baseUrl: next.baseUrl, model: next.model })
                  }}
                >
                  {Object.entries(API_PRESETS).map(([key, value]) => (
                    <option key={key} value={key}>
                      {value.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-[#78716c]">
                Model Name
                <input
                  className="mt-1 w-full rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm text-[#1c1917]"
                  value={api.model}
                  onChange={(event) => onApi({ ...api, model: event.target.value })}
                  placeholder="模型名"
                />
              </label>
              <label className="text-xs text-[#78716c] md:col-span-2">
                Base URL
                <input
                  className="mt-1 w-full rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm text-[#1c1917]"
                  value={api.baseUrl}
                  onChange={(event) => onApi({ ...api, baseUrl: event.target.value })}
                  placeholder="Base URL"
                />
              </label>
              <label className="text-xs text-[#78716c] md:col-span-2">
                API Key
                <input
                  className="mt-1 w-full rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm text-[#1c1917]"
                  type="password"
                  value={api.apiKey}
                  onChange={(event) => onApi({ ...api, apiKey: event.target.value })}
                  placeholder="API Key（仅保存在本机）"
                />
              </label>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#78716c]">
              密钥只保存在本机 localStorage，不会上传到工坊服务器。浏览器会直接请求你填写的接口。若遇到跨域限制，可改用支持 CORS 的网关。
            </p>
            <p className="mt-2 text-sm text-[#0f766e]">{active ? '当前正在使用自定义 API。' : '保存设置后可切换到此引擎。'}</p>
            <button
              className="mt-3 rounded-full bg-[#1c1917] px-4 py-2 text-sm text-white"
              onClick={() => onActivate('api')}
            >
              {active ? '保存当前设置' : '切换到此引擎'}
            </button>
          </section>
        )}
      </div>
    </div>
  )
}

export function LoopModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="serif text-2xl">产品闭环</h3>
          <button onClick={onClose}>关闭</button>
        </div>
        <div className="grid gap-2 md:grid-cols-4">
          {['内容需求', 'AI 生成', '多分支推演', '效果验证'].map((item, index) => (
            <div key={item} className="rounded-2xl bg-[#faf9f6] p-3 text-center">
              <div className="text-[11px] text-[#a8a29e]">0{index + 1}</div>
              <div className="mt-1 text-sm font-medium">{item}</div>
            </div>
          ))}
        </div>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#44403c]">
          <li>打开即用《豪门替身反杀录》，展示积木化的人物、结构与伏笔，而不是空白对话框。</li>
          <li>点击生成开篇，等待流式成稿，再点一条分支或输入自定义指令，证明共创而非一次出稿。</li>
          <li>切到剧情树，从旧节点分叉并对照两条路径，同时看右侧张力曲线与体检卡片如何跟着变。</li>
        </ol>
        <p className="mt-3 text-xs leading-5 text-[#78716c]">
          这套闭环同时服务面试演示和真实创作：前者要 10 秒内看到完整回路，后者要能改人设、注伏笔、换引擎、导出成稿。
        </p>
      </div>
    </div>
  )
}

