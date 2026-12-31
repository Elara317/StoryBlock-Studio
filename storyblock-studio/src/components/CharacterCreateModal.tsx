import { useState } from 'react'
import type { Character } from '../types'
import { randomCharacterDraft } from '../engine/prologue'
import { uid } from '../lib/id'

type Props = {
  open: boolean
  existingNames: string[]
  onClose: () => void
  onSave: (character: Character) => void
}

const EMPTY = {
  name: '',
  role: '',
  traits: '',
  secret: '',
  appearance: '',
  relationships: '',
}

export function CharacterCreateModal({ open, existingNames, onClose, onSave }: Props) {
  const [form, setForm] = useState(EMPTY)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-3 sm:items-center">
      <div className="w-full max-w-lg rounded-3xl bg-white p-4 shadow-xl sm:p-6">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-[#3d4f8f]">人物积木</div>
            <h2 className="serif text-2xl">创建新人物</h2>
          </div>
          <button
            className="rounded-full border border-[#e7e5e4] px-3 py-1 text-sm"
            onClick={() => {
              setForm(EMPTY)
              onClose()
            }}
          >
            关闭
          </button>
        </div>
        <button
          className="mb-3 rounded-full bg-[#eef2ff] px-3 py-1.5 text-sm text-[#3d4f8f]"
          onClick={() => {
            const draft = randomCharacterDraft(existingNames)
            setForm({
              name: draft.name,
              role: draft.role,
              traits: draft.traits,
              secret: draft.secret,
              appearance: draft.appearance ?? '',
              relationships: draft.relationships,
            })
          }}
        >
          随机灵感捏人
        </button>
        <div className="grid gap-2">
          <input className="rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm" placeholder="姓名" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <input className="rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm" placeholder="身份 / 标签，例如：被辞退的秘书" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} />
          <input className="rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm" placeholder="性格特点" value={form.traits} onChange={(event) => setForm({ ...form, traits: event.target.value })} />
          <input className="rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm" placeholder="隐藏动机 / 秘密" value={form.secret} onChange={(event) => setForm({ ...form, secret: event.target.value })} />
          <input className="rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm" placeholder="外貌特征" value={form.appearance} onChange={(event) => setForm({ ...form, appearance: event.target.value })} />
          <input className="rounded-xl border border-[#e7e5e4] px-3 py-2 text-sm" placeholder="人物关系" value={form.relationships} onChange={(event) => setForm({ ...form, relationships: event.target.value })} />
        </div>
        <button
          className="mt-4 w-full rounded-full bg-[#3d4f8f] px-4 py-2.5 text-white"
          onClick={() => {
            if (!form.name.trim()) return
            onSave({
              id: uid('ch'),
              name: form.name.trim(),
              role: form.role.trim() || '角色',
              traits: form.traits.trim() || '待补充',
              secret: form.secret.trim() || '待补充',
              appearance: form.appearance.trim(),
              relationships: form.relationships.trim() || '待补充',
            })
            setForm(EMPTY)
          }}
        >
          保存这个人物
        </button>
      </div>
    </div>
  )
}
