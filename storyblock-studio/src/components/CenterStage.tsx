import { useState } from 'react'
import type { BranchOption, Project, SceneNode } from '../types'
import { storyBackgroundOf } from '../engine/prologue'
import { StoryTree } from './StoryTree'

type ViewMode = 'read' | 'tree' | 'split'

type Props = {
  project: Project
  view: ViewMode
  streamingText: string
  generating: boolean
  customPrompt: string
  compareIds: string[]
  note: string
  onView: (view: ViewMode) => void
  onGenerate: () => void
  onRegenerate: () => void
  onEdit: (text: string) => void
  onChooseBranch: (branch: BranchOption) => void
  onCustomPrompt: (value: string) => void
  onSelectNode: (id: string) => void
  onToggleCompare: (id: string) => void
  onRerollBranches: () => void
  onChange: (project: Project) => void
  onManualWrite: () => void
}

export function CenterStage({
  project,
  view,
  streamingText,
  generating,
  customPrompt,
  compareIds,
  note,
  onView,
  onGenerate,
  onRegenerate,
  onEdit,
  onChooseBranch,
  onCustomPrompt,
  onSelectNode,
  onToggleCompare,
  onRerollBranches,
  onChange,
  onManualWrite,
}: Props) {
  const [editingBackground, setEditingBackground] = useState(false)
  const selected = project.nodes.find((node) => node.id === project.selectedNodeId) ?? null
  const pathNodes = project.activePath
    .map((id) => project.nodes.find((node) => node.id === id))
    .filter((node): node is SceneNode => Boolean(node))
  const compareNodes = compareIds
    .map((id) => project.nodes.find((node) => node.id === id))
    .filter((node): node is SceneNode => Boolean(node))
  const displayText = generating ? streamingText : (selected?.text ?? '')
  const hasScene = Boolean(selected) || generating
  const background = storyBackgroundOf(project)

  return (
    <main className="flex h-full min-h-0 flex-col gap-3 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="serif text-xl">人机共创舞台</h2>
          <p className="text-xs text-[#78716c]">
            {project.title} · {project.mode === 'drama' ? '短剧' : '小说'} · 主路径 {pathNodes.length} 幕
          </p>
        </div>
        <div className="flex rounded-full border border-[#e7e5e4] bg-white p-1">
          {(
            [
              ['read', '共创阅读'],
              ['tree', '剧情树'],
              ['split', '分屏'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              className={`rounded-full px-3 py-1 text-xs ${view === id ? 'bg-[#1c1917] text-white' : ''}`}
              onClick={() => onView(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid min-h-0 flex-1 gap-3 ${view === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        {(view === 'read' || view === 'split') && (
          <section className="scroll-thin flex min-h-0 flex-col overflow-auto rounded-2xl border border-[#e7e5e4] bg-white p-4 shadow-[var(--shadow)]">
            <article className="mb-4 rounded-2xl border border-[#fed7aa] bg-[#fff7ed] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] tracking-wide text-[#c2410c]">序幕</div>
                  <h3 className="serif text-lg">序幕 · 故事背景与开局设定</h3>
                </div>
                <button
                  className="rounded-full border border-[#fdba74] bg-white px-3 py-1 text-xs"
                  onClick={() => setEditingBackground((value) => !value)}
                >
                  {editingBackground ? '完成编辑' : '编辑背景'}
                </button>
              </div>
              {editingBackground ? (
                <div className="grid gap-2">
                  <input
                    className="rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
                    value={project.storyline.setting}
                    onChange={(event) => onChange({ ...project, storyline: { ...project.storyline, setting: event.target.value } })}
                    placeholder="时代 / 地点"
                  />
                  <textarea
                    className="min-h-[72px] rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
                    value={project.storyline.background || project.storyline.premise}
                    onChange={(event) => onChange({ ...project, storyline: { ...project.storyline, background: event.target.value } })}
                    placeholder="故事背景"
                  />
                  <textarea
                    className="min-h-[64px] rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
                    value={project.storyline.premise}
                    onChange={(event) => onChange({ ...project, storyline: { ...project.storyline, premise: event.target.value } })}
                    placeholder="开局设定 / 前提"
                  />
                  <textarea
                    className="min-h-[64px] rounded-lg border border-[#e7e5e4] bg-white px-2 py-1.5 text-sm"
                    value={project.storyline.conflict || project.storyline.premise}
                    onChange={(event) => onChange({ ...project, storyline: { ...project.storyline, conflict: event.target.value } })}
                    placeholder="核心冲突"
                  />
                </div>
              ) : (
                <div className="space-y-1.5 text-sm leading-6 text-[#44403c]">
                  <p><span className="text-[#9a3412]">时代与地点：</span>{background.setting}</p>
                  <p><span className="text-[#9a3412]">故事背景：</span>{background.background}</p>
                  <p><span className="text-[#9a3412]">开局设定：</span>{background.premise}</p>
                  <p><span className="text-[#9a3412]">核心冲突：</span>{background.conflict}</p>
                  <p><span className="text-[#9a3412]">人物关系：</span>{background.relationships}</p>
                </div>
              )}
            </article>

            {!hasScene && (
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  className="rounded-full bg-[#c2410c] px-5 py-2.5 text-white disabled:opacity-60"
                  onClick={onGenerate}
                  disabled={generating}
                >
                  生成开篇
                </button>
                <button className="rounded-full border border-[#1c1917] px-5 py-2.5 text-sm" onClick={onManualWrite}>
                  手动写这一幕
                </button>
              </div>
            )}

            {!hasScene ? (
              <div className="flex flex-1 flex-col items-start gap-3 py-2">
                <div className="rounded-full bg-[#fff7ed] px-3 py-1 text-xs text-[#c2410c]">先看清背景，再进入第一幕</div>
                <h3 className="serif text-2xl leading-tight">背景已经就位，第一幕可以从这里开始。</h3>
                <p className="max-w-xl text-sm leading-7 text-[#57534e]">
                  当前已载入《{project.title}》。你可以让系统生成开篇，也可以自己写下第一幕。
                </p>
              </div>
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <div className="text-sm font-medium">{selected?.title ?? '正在生成…'}</div>
                  {selected && (
                    <span className="rounded-full bg-[#f5f5f4] px-2 py-0.5 text-[11px] text-[#57534e]">
                      {selected.beatType}
                    </span>
                  )}
                  <button
                    className="ml-auto rounded-full border border-[#e7e5e4] px-3 py-1 text-xs"
                    onClick={onRegenerate}
                    disabled={generating || !selected}
                  >
                    重写本幕
                  </button>
                </div>
                {generating ? (
                  <pre className={`serif whitespace-pre-wrap text-[15px] leading-8 ${generating ? 'caret' : ''}`}>
                    {displayText}
                  </pre>
                ) : (
                  <textarea
                    className="serif min-h-[280px] w-full flex-1 resize-none rounded-xl border border-[#f5f5f4] bg-[#faf9f6] p-3 text-[15px] leading-8 outline-none"
                    value={selected?.text ?? ''}
                    onChange={(event) => onEdit(event.target.value)}
                  />
                )}
                {note && <p className="mt-2 text-xs text-[#b45309]">{note}</p>}

                {selected && !generating && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium">下一幕，你想怎么走？</div>
                      <button
                        className="rounded-full border border-[#e7e5e4] px-3 py-1 text-xs"
                        onClick={onRerollBranches}
                      >
                        换一批分支灵感
                      </button>
                    </div>
                    <div className="grid gap-2 md:grid-cols-2">
                      {selected.branches.map((branch) => (
                        <button
                          key={branch.id}
                          className={`rounded-2xl border p-3 text-left ${
                            project.pendingBranchTitle === branch.title
                              ? 'border-[#c2410c] bg-[#fff7ed]'
                              : 'border-[#e7e5e4] bg-[#faf9f6]'
                          }`}
                          onClick={() => onChooseBranch(branch)}
                        >
                          <div className="text-sm font-medium">{branch.title}</div>
                          <div className="mt-1 text-[11px] text-[#c2410c]">{branch.beatType}</div>
                          <div className="mt-2 text-xs text-[#57534e]">张力 {branch.tensionDelta > 0 ? '+' : ''}{branch.tensionDelta}</div>
                          <div className="mt-1 text-xs leading-5 text-[#78716c]">{branch.foreshadowImpact}</div>
                        </button>
                      ))}
                    </div>
                    <div className="rounded-2xl border border-[#1c1917] bg-[#faf9f6] p-3">
                      <div className="mb-1 text-sm font-medium">自己指定下一幕剧情</div>
                      <p className="mb-2 text-xs leading-5 text-[#78716c]">不选上面的分支也可以。写下你想让故事怎么走，再交给系统续写。</p>
                      <textarea
                        className="min-h-[72px] w-full rounded-xl border border-[#e7e5e4] bg-white px-3 py-2 text-sm"
                        placeholder="例如：沈清欢先不揭穿，只把婚戒放回桌上，让对方自己露出破绽。"
                        value={customPrompt}
                        onChange={(event) => onCustomPrompt(event.target.value)}
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          className="rounded-full bg-[#1c1917] px-4 py-2 text-sm text-white disabled:opacity-60"
                          onClick={onGenerate}
                          disabled={generating}
                        >
                          按我的剧情推演下一幕
                        </button>
                        <button className="rounded-full border border-[#1c1917] px-4 py-2 text-sm" onClick={onManualWrite}>
                          手动写这一幕
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {(view === 'tree' || view === 'split') && (
          <StoryTree
            project={project}
            compareIds={compareIds}
            onSelect={onSelectNode}
            onToggleCompare={onToggleCompare}
          />
        )}
      </div>

      {compareNodes.length === 2 && (
        <section className="grid gap-3 md:grid-cols-2">
          {compareNodes.map((node) => (
            <article key={node.id} className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
              <div className="text-sm font-medium">{node.title}</div>
              <div className="mt-1 text-xs text-[#78716c]">
                冲突 {node.scores.conflict} · 张力 {node.scores.tension} · 钩子 {node.scores.hook}
              </div>
              <pre className="serif mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-xs leading-6">{node.text}</pre>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}
