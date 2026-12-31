import { useState } from 'react'
import type { Character, Foreshadow, Mode } from '../types'
import { randomCharacterDraft } from '../engine/prologue'
import { uid } from '../lib/id'

type DraftCharacter = Omit<Character, 'id'> & { id: string }

type Props = {
  open: boolean
  defaultMode: Mode
  onClose: () => void
  onCreate: (input: {
    title: string
    mode: Mode
    setting: string
    background: string
    premise: string
    conflict: string
    tone: string
    characters: Character[]
    foreshadows: Foreshadow[]
  }) => void
}

function emptyCharacter(): DraftCharacter {
  return {
    id: uid('ch'),
    name: '',
    role: '主角',
    traits: '',
    secret: '',
    relationships: '',
    appearance: '',
  }
}

export function OriginalStoryModal({ open, defaultMode, onClose, onCreate }: Props) {
  const [title, setTitle] = useState('')
  const [mode, setMode] = useState<Mode>(defaultMode)
  const [setting, setSetting] = useState('')
  const [background, setBackground] = useState('')
  const [premise, setPremise] = useState('')
  const [conflict, setConflict] = useState('')
  const [characters, setCharacters] = useState<DraftCharacter[]>([emptyCharacter()])
  const [propTitle, setPropTitle] = useState('')
  const [propDetail, setPropDetail] = useState('')

  if (!open) return null

  function updateCharacter(id: string, patch: Partial<DraftCharacter>) {
    setCharacters((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-3 sm:items-center">
      <div className="scroll-thin max-h-[92vh] w-full max-w-2xl overflow-auto rounded-3xl bg-white p-4 shadow-xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-[#c2410c]">原创故事创建向导</div>
            <h2 className="serif text-2xl">从零写出你自己的故事</h2>
            <p className="mt-1 text-sm leading-6 text-[#57534e]">先定背景和人物，再进入工坊生成开篇或亲手写第一幕。</p>
          </div>
          <button className="rounded-full border border-[#e7e5e4] px-3 py-1 text-sm" onClick={onClose}>
            关闭
          </button>
        </div>

        <label className="mb-1 block text-xs text-[#78716c]">故事标题</label>
        <input
          className="mb-3 w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="例如：雨夜便利店的第二把钥匙"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />

        <div className="mb-3 grid grid-cols-2 gap-2">
          <button
            className={`rounded-xl px-3 py-2 text-sm ${mode === 'drama' ? 'bg-[#1c1917] text-white' : 'bg-[#f5f5f4]'}`}
            onClick={() => setMode('drama')}
          >
            短剧模式
          </button>
          <button
            className={`rounded-xl px-3 py-2 text-sm ${mode === 'novel' ? 'bg-[#1c1917] text-white' : 'bg-[#f5f5f4]'}`}
            onClick={() => setMode('novel')}
          >
            小说模式
          </button>
        </div>

        <label className="mb-1 block text-xs text-[#78716c]">时代 / 地点</label>
        <input
          className="mb-3 w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="例如：当代江城 · 旧城区夜市与派出所"
          value={setting}
          onChange={(event) => setSetting(event.target.value)}
        />
        <label className="mb-1 block text-xs text-[#78716c]">故事背景与开局设定</label>
        <textarea
          className="mb-3 min-h-[88px] w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="例如：父亲失踪三年后，女主在旧货摊发现他的工牌，摊主却说这东西昨晚才出现。"
          value={background}
          onChange={(event) => setBackground(event.target.value)}
        />
        <label className="mb-1 block text-xs text-[#78716c]">核心剧情设定</label>
        <textarea
          className="mb-3 min-h-[72px] w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="例如：她必须在天亮前找到父亲留下的第二把钥匙，否则旧案会被重新定性。"
          value={premise}
          onChange={(event) => setPremise(event.target.value)}
        />
        <label className="mb-1 block text-xs text-[#78716c]">核心冲突</label>
        <textarea
          className="mb-3 min-h-[64px] w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="例如：帮她的人正是当年办案的人，而他不想让旧案翻出来。"
          value={conflict}
          onChange={(event) => setConflict(event.target.value)}
        />

        <div className="mb-2 flex items-center justify-between">
          <div className="text-sm font-medium">原创人物（1–3 个）</div>
          {characters.length < 3 && (
            <button
              className="rounded-full border border-[#c7d2fe] px-3 py-1 text-xs text-[#3d4f8f]"
              onClick={() => setCharacters((prev) => [...prev, emptyCharacter()])}
            >
              + 再加一个人物
            </button>
          )}
        </div>
        <div className="mb-3 space-y-3">
          {characters.map((character, index) => (
            <div key={character.id} className="rounded-2xl border border-[#e0e7ff] bg-[#f8fafc] p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-xs text-[#3d4f8f]">人物 {index + 1}</div>
                <button
                  className="text-xs text-[#0f766e]"
                  onClick={() => {
                    const draft = randomCharacterDraft(characters.map((item) => item.name))
                    updateCharacter(character.id, { ...draft, appearance: draft.appearance ?? '' })
                  }}
                >
                  随机灵感捏人
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <input className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm" placeholder="姓名" value={character.name} onChange={(event) => updateCharacter(character.id, { name: event.target.value })} />
                <input className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm" placeholder="身份，例如：夜市摊主" value={character.role} onChange={(event) => updateCharacter(character.id, { role: event.target.value })} />
                <input className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm sm:col-span-2" placeholder="性格特点" value={character.traits} onChange={(event) => updateCharacter(character.id, { traits: event.target.value })} />
                <input className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm sm:col-span-2" placeholder="秘密 / 动机" value={character.secret} onChange={(event) => updateCharacter(character.id, { secret: event.target.value })} />
                <input className="rounded-lg border border-[#e7e5e4] px-2 py-1.5 text-sm sm:col-span-2" placeholder="人物关系" value={character.relationships} onChange={(event) => updateCharacter(character.id, { relationships: event.target.value })} />
              </div>
            </div>
          ))}
        </div>

        <label className="mb-1 block text-xs text-[#78716c]">可选：初始伏笔 / 道具</label>
        <input
          className="mb-2 w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="例如：第二把钥匙"
          value={propTitle}
          onChange={(event) => setPropTitle(event.target.value)}
        />
        <input
          className="mb-4 w-full rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm"
          placeholder="它为什么重要"
          value={propDetail}
          onChange={(event) => setPropDetail(event.target.value)}
        />

        <button
          className="w-full rounded-full bg-[#c2410c] px-4 py-2.5 text-white"
          onClick={() => {
            const ready = characters
              .filter((item) => item.name.trim())
              .map((item) => ({
                ...item,
                name: item.name.trim(),
                role: item.role.trim() || '角色',
                traits: item.traits.trim() || '待补充',
                secret: item.secret.trim() || '待补充',
                relationships: item.relationships.trim() || '待补充',
                appearance: item.appearance?.trim() || '',
              }))
            onCreate({
              title,
              mode,
              setting,
              background,
              premise: premise || background,
              conflict: conflict || premise || background,
              tone: mode === 'drama' ? '紧、狠、每集留钩' : '克制、细腻、有余温',
              characters: ready.length > 0 ? ready : [{ ...emptyCharacter(), name: '未命名主角', traits: '待补充', secret: '待补充', relationships: '待补充' }],
              foreshadows: propTitle.trim()
                ? [{ id: uid('fs'), title: propTitle.trim(), detail: propDetail.trim() || '写下它为什么重要。', kind: 'prop', status: 'unplanted', injected: false }]
                : [],
            })
            setTitle('')
            setSetting('')
            setBackground('')
            setPremise('')
            setConflict('')
            setCharacters([emptyCharacter()])
            setPropTitle('')
            setPropDetail('')
          }}
        >
          进入工坊开始创作
        </button>
      </div>
    </div>
  )
}
