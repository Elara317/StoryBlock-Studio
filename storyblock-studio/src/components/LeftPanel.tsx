import { useState } from 'react'
import type { Character, Foreshadow, Mode, Project, TemplateCategory } from '../types'
import { TEMPLATES } from '../data/templates'
import { uid } from '../lib/id'
import { statusLabel } from '../engine/compile'
import { CharacterCreateModal } from './CharacterCreateModal'

type Props = {
  project: Project
  onMode: (mode: Mode) => void
  onLoadTemplate: (id: string) => void
  onMashup: () => void
  onOpenOriginal: () => void
  onChange: (project: Project) => void
  onUpsertCharacter: (character: Character) => void
  onRemoveCharacter: (id: string) => void
  onToggleInject: (id: string) => void
  onCycleForeshadow: (id: string) => void
  onUpsertForeshadow: (item: Foreshadow) => void
}

const FILTERS: { id: 'all' | TemplateCategory; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'hit', label: '爆款短剧' },
  { id: 'mystery', label: '悬疑脑洞' },
  { id: 'novel', label: '小说创作' },
]

export function LeftPanel({
  project,
  onMode,
  onLoadTemplate,
  onMashup,
  onOpenOriginal,
  onChange,
  onUpsertCharacter,
  onRemoveCharacter,
  onToggleInject,
  onCycleForeshadow,
  onUpsertForeshadow,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [creatingCharacter, setCreatingCharacter] = useState(false)
  const [filter, setFilter] = useState<'all' | TemplateCategory>('all')
  const visibleTemplates = TEMPLATES.filter((item) => filter === 'all' || item.category === filter)

  return (
    <aside className="scroll-thin flex h-full flex-col gap-3 overflow-auto p-3">
      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3 shadow-[var(--shadow)]">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="serif text-lg">积木拼装台</h2>
          <span className="text-[11px] text-[#78716c]">Builder</span>
        </div>
        <button className="mb-2 w-full rounded-xl bg-[#c2410c] px-3 py-2 text-sm text-white" onClick={onOpenOriginal}>
          + 从零原创故事
        </button>
        <button
          className="mb-2 w-full rounded-xl bg-[#3d4f8f] px-3 py-2 text-sm font-semibold text-white"
          onClick={() => setCreatingCharacter(true)}
        >
          + 创建新人物
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            className={`rounded-xl px-3 py-2 text-sm ${project.mode === 'drama' ? 'bg-[#1c1917] text-white' : 'bg-[#f5f5f4]'}`}
            onClick={() => onMode('drama')}
          >
            短剧模式
          </button>
          <button
            className={`rounded-xl px-3 py-2 text-sm ${project.mode === 'novel' ? 'bg-[#1c1917] text-white' : 'bg-[#f5f5f4]'}`}
            onClick={() => onMode('novel')}
          >
            小说模式
          </button>
        </div>
        <p className="mt-2 text-xs leading-5 text-[#78716c]">
          {project.mode === 'drama'
            ? '高密度钩子、反转与付费卡点。'
            : '更重场景气味、内心与人物关系。'}
        </p>
      </section>

      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">一键模板</h3>
          <button className="rounded-full bg-[#1c1917] px-2.5 py-1 text-[11px] text-white" onClick={onMashup}>
            随机抽积木
          </button>
        </div>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              className={`rounded-full px-2.5 py-1 text-[11px] ${
                filter === item.id ? 'bg-[#c2410c] text-white' : 'bg-[#f5f5f4] text-[#57534e]'
              }`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          className="mb-2 w-full rounded-xl border border-dashed border-[#c2410c] bg-[#fff7ed] px-3 py-2 text-left text-sm text-[#9a3412]"
          onClick={onOpenOriginal}
        >
          + 从零原创故事 · 自己写背景和人物
        </button>
        <div className="space-y-2">
          {visibleTemplates.map((item) => (
            <button
              key={item.id}
              className={`w-full rounded-xl border px-3 py-2 text-left ${
                project.templateId === item.id ? 'border-[#c2410c] bg-[#fff7ed]' : 'border-[#e7e5e4] bg-[#faf9f6]'
              }`}
              onClick={() => onLoadTemplate(item.id)}
            >
              <div className="text-sm font-medium">《{item.title}》</div>
              <div className="text-xs text-[#78716c]">{item.subtitle}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="block-story rounded-2xl border p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#b45309]">故事线积木</h3>
          <span className="text-[11px] text-[#a8a29e]">Storyline</span>
        </div>
        <label className="mb-2 block text-xs text-[#78716c]">作品名</label>
        <input
          className="mb-2 w-full rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
          value={project.title}
          onChange={(event) => onChange({ ...project, title: event.target.value })}
        />
        <label className="mb-2 block text-xs text-[#78716c]">前提</label>
        <textarea
          className="mb-2 min-h-[72px] w-full rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
          value={project.storyline.premise}
          onChange={(event) =>
            onChange({ ...project, storyline: { ...project.storyline, premise: event.target.value } })
          }
        />
        <label className="mb-2 block text-xs text-[#78716c]">场景 / 调性</label>
        <input
          className="mb-2 w-full rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
          value={project.storyline.setting}
          onChange={(event) =>
            onChange({ ...project, storyline: { ...project.storyline, setting: event.target.value } })
          }
        />
        <input
          className="mb-2 w-full rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
          value={project.storyline.tone}
          onChange={(event) =>
            onChange({ ...project, storyline: { ...project.storyline, tone: event.target.value } })
          }
        />
        <label className="mb-1 block text-xs text-[#78716c]">目标集数 / 章数</label>
        <input
          type="number"
          min={1}
          className="w-full rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
          value={project.storyline.targetCount}
          onChange={(event) =>
            onChange({
              ...project,
              storyline: { ...project.storyline, targetCount: Number(event.target.value) || 1 },
            })
          }
        />
      </section>

      <section className="block-beat rounded-2xl border p-3">
        <h3 className="mb-2 text-sm font-semibold text-[#c2410c]">结构节点</h3>
        <div className="space-y-2">
          {project.storyline.beats.map((beat, index) => (
            <div key={beat.id} className="flex items-start gap-2 rounded-xl bg-white/80 p-2">
              <input
                type="checkbox"
                checked={beat.enabled}
                onChange={() =>
                  onChange({
                    ...project,
                    storyline: {
                      ...project.storyline,
                      beats: project.storyline.beats.map((item) =>
                        item.id === beat.id ? { ...item, enabled: !item.enabled } : item,
                      ),
                    },
                  })
                }
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm">{beat.name}</div>
                <div className="text-xs text-[#78716c]">{beat.hint}</div>
              </div>
              <div className="flex flex-col gap-1">
                <button
                  className="text-xs text-[#78716c]"
                  onClick={() => {
                    if (index === 0) return
                    const beats = [...project.storyline.beats]
                    ;[beats[index - 1], beats[index]] = [beats[index], beats[index - 1]]
                    onChange({ ...project, storyline: { ...project.storyline, beats } })
                  }}
                >
                  上移
                </button>
                <button
                  className="text-xs text-[#78716c]"
                  onClick={() => {
                    if (index === project.storyline.beats.length - 1) return
                    const beats = [...project.storyline.beats]
                    ;[beats[index + 1], beats[index]] = [beats[index], beats[index + 1]]
                    onChange({ ...project, storyline: { ...project.storyline, beats } })
                  }}
                >
                  下移
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="block-character rounded-2xl border p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#3d4f8f]">人物积木</h3>
          <span className="text-[11px] text-[#a8a29e]">Characters</span>
        </div>
        <button
          className="mb-2 w-full rounded-xl bg-[#3d4f8f] px-3 py-2 text-sm font-semibold text-white"
          onClick={() => setCreatingCharacter(true)}
        >
          + 创建新人物
        </button>
        <div className="space-y-2">
          {project.characters.map((character) => (
            <div key={character.id} className="rounded-xl bg-white/90 p-2">
              <button className="flex w-full items-center justify-between text-left" onClick={() => setEditingId(editingId === character.id ? null : character.id)}>
                <div>
                  <div className="text-sm font-medium">{character.name}</div>
                  <div className="text-xs text-[#0f766e]">{character.role}</div>
                </div>
                <span className="text-xs text-[#78716c]">{editingId === character.id ? '收起' : '编辑'}</span>
              </button>
              {editingId === character.id && (
                <div className="mt-2 space-y-1.5">
                  {(['name', 'role', 'traits', 'secret', 'appearance', 'relationships'] as const).map((field) => (
                    <input
                      key={field}
                      className="w-full rounded-lg border border-[#e7e5e4] px-2 py-1 text-xs"
                      placeholder={field === 'appearance' ? '外貌特征' : field}
                      value={character[field] ?? ''}
                      onChange={(event) => onUpsertCharacter({ ...character, [field]: event.target.value })}
                    />
                  ))}
                  <button className="text-xs text-[#9a3412]" onClick={() => onRemoveCharacter(character.id)}>
                    删除人物
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="block-foreshadow rounded-2xl border p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#6d28d9]">伏笔 & 道具</h3>
          <button
            className="text-xs text-[#6d28d9]"
            onClick={() =>
              onUpsertForeshadow({
                id: uid('fs'),
                title: '新伏笔',
                detail: '写下它为什么重要。',
                kind: 'prop',
                status: 'unplanted',
                injected: false,
              })
            }
          >
            添加积木
          </button>
        </div>
        <div className="space-y-2">
          {project.foreshadows.map((item) => (
            <div key={item.id} className={`rounded-xl p-2 ${item.injected ? 'bg-[#ede9fe]' : 'bg-white/90'}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-xs leading-5 text-[#78716c]">{item.detail}</div>
                </div>
                <button
                  className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] text-[#6d28d9]"
                  onClick={() => onCycleForeshadow(item.id)}
                >
                  {statusLabel(item.status)}
                </button>
              </div>
              <button
                className="mt-2 rounded-full border border-[#ddd6fe] px-2 py-1 text-xs"
                onClick={() => onToggleInject(item.id)}
              >
                {item.injected ? '已锁定下一幕' : '注入下一幕'}
              </button>
            </div>
          ))}
        </div>
      </section>
      <CharacterCreateModal
        open={creatingCharacter}
        existingNames={project.characters.map((item) => item.name)}
        onClose={() => setCreatingCharacter(false)}
        onSave={(character) => {
          onUpsertCharacter(character)
          setCreatingCharacter(false)
          setEditingId(character.id)
        }}
      />
    </aside>
  )
}
