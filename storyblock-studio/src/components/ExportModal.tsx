import { useMemo, useState } from 'react'
import type { Project } from '../types'
import { compileManuscript } from '../engine/compile'
import {
  buildDramaPack,
  buildNovelPack,
  dramaPackMarkdown,
  novelPackMarkdown,
} from '../engine/handoff'
import { downloadText } from '../lib/id'
import { exportProjectJson, importProjectJson } from '../lib/storage'

type TabId = 'read' | 'handoff'

export function ExportModal({
  open,
  project,
  onClose,
  onImport,
}: {
  open: boolean
  project: Project
  onClose: () => void
  onImport: (project: Project) => void
}) {
  const [tab, setTab] = useState<TabId>('read')
  const [copiedKey, setCopiedKey] = useState('')
  const manuscript = useMemo(() => compileManuscript(project), [project])
  const dramaPack = useMemo(() => (project.mode === 'drama' ? buildDramaPack(project) : null), [project])
  const novelPack = useMemo(() => (project.mode === 'novel' ? buildNovelPack(project) : null), [project])
  const handoffText = project.mode === 'drama' && dramaPack ? dramaPackMarkdown(dramaPack) : novelPack ? novelPackMarkdown(novelPack) : ''
  const handoffJson =
    project.mode === 'drama' && dramaPack
      ? JSON.stringify(dramaPack, null, 2)
      : novelPack
        ? JSON.stringify(novelPack, null, 2)
        : ''

  if (!open) return null

  const readLabel = project.mode === 'drama' ? '阅读剧本' : '阅读成稿'
  const handoffLabel = project.mode === 'drama' ? 'AI 短剧分镜生产包' : 'AI 扩写指令包'
  const copyAllLabel = project.mode === 'drama' ? '一键复制整套短剧生产包' : '一键复制全书扩写母本'

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text)
    setCopiedKey(key)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col rounded-3xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="serif text-2xl">串联成稿</h3>
            <p className="mt-1 text-xs text-[#78716c]">
              {project.mode === 'drama'
                ? '阅读剧本可直接改稿；分镜生产包可喂给可灵 / 即梦 / AI 漫剧 / 视频生成工具。'
                : '阅读成稿可直接改；扩写指令包可发给 DeepSeek / ChatGPT / Claude / Kimi。'}
            </p>
          </div>
          <button onClick={onClose}>关闭</button>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {(
            [
              ['read', readLabel],
              ['handoff', handoffLabel],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              className={`rounded-full px-3 py-1.5 text-sm ${tab === id ? 'bg-[#1c1917] text-white' : 'border border-[#e7e5e4]'}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="scroll-thin min-h-[320px] flex-1 overflow-auto rounded-2xl bg-[#faf9f6] p-3">
          {tab === 'read' ? (
            <pre className="whitespace-pre-wrap text-xs leading-6">{manuscript}</pre>
          ) : project.mode === 'drama' && dramaPack ? (
            <div className="space-y-4">
              <section className="rounded-2xl border border-[#fed7aa] bg-[#fff7ed] p-3">
                <div className="text-sm font-semibold">故事背景 / 前情提要</div>
                <pre className="mt-2 whitespace-pre-wrap text-xs leading-6">{dramaPack.prologue}</pre>
              </section>
              <section>
                <div className="mb-2 text-sm font-semibold">角色视觉一致性锚点表</div>
                <div className="grid gap-2 md:grid-cols-2">
                  {dramaPack.visualSheet.map((item) => (
                    <article key={item.name} className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
                      <div className="text-sm font-medium">
                        {item.name} · {item.role}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[#57534e]">年龄与气质：{item.ageVibe}</p>
                      <p className="text-xs leading-5 text-[#57534e]">发型：{item.hair}</p>
                      <p className="text-xs leading-5 text-[#57534e]">标志服装：{item.outfit}</p>
                      <p className="text-xs leading-5 text-[#57534e]">关键视觉特征：{item.keyTraits}</p>
                      <p className="mt-2 text-[11px] leading-5 text-[#3d4f8f]">中文视觉锚点：{item.promptZh}</p>
                      <p className="mt-1 text-[11px] leading-5 text-[#78716c]">English visual anchor: {item.promptEn}</p>
                    </article>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <div className="text-sm font-semibold">标准分镜脚本 & 逐镜视频 Prompt</div>
                {dramaPack.episodes.length === 0 ? (
                  <p className="text-sm text-[#78716c]">当前主路径还没有成稿。先生成开篇，再导出分镜。</p>
                ) : (
                  dramaPack.episodes.map((episode) => (
                    <div key={episode.episode} className="space-y-2">
                      <div className="text-sm font-medium">
                        {episode.title} · {episode.sceneTitle}
                      </div>
                      {episode.shots.map((shot) => (
                        <article key={shot.shotNo} className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm font-medium">镜号 {shot.shotNo}</div>
                            <button
                              className="rounded-full border border-[#e7e5e4] px-2.5 py-1 text-[11px]"
                              onClick={() =>
                                copyText(
                                  shot.shotNo,
                                  `中文视频 Prompt：${shot.promptZh}\nEnglish video prompt: ${shot.promptEn}`,
                                )
                              }
                            >
                              {copiedKey === shot.shotNo ? '已复制本镜 Prompt' : '复制本镜 Prompt'}
                            </button>
                          </div>
                          <p className="mt-2 text-xs leading-5">建议时长：{shot.duration}</p>
                          <p className="text-xs leading-5">景别与运镜：{shot.camera}</p>
                          <p className="text-xs leading-5">画面主体与动作神态：{shot.action}</p>
                          <p className="text-xs leading-5">台词/旁白：{shot.dialogue}</p>
                          <p className="text-xs leading-5">BGM/音效情绪：{shot.sound}</p>
                          <p className="mt-2 rounded-xl bg-[#faf9f6] p-2 text-[11px] leading-5 text-[#3d4f8f]">中文视频 Prompt：{shot.promptZh}</p>
                          <p className="mt-1 rounded-xl bg-[#faf9f6] p-2 text-[11px] leading-5 text-[#57534e]">English video prompt: {shot.promptEn}</p>
                        </article>
                      ))}
                    </div>
                  ))
                )}
              </section>
            </div>
          ) : novelPack ? (
            <div className="space-y-4">
              <section className="rounded-2xl border border-[#fed7aa] bg-[#fff7ed] p-3">
                <div className="text-sm font-semibold">故事背景 / 前情提要</div>
                <p className="mt-2 text-xs leading-5">时代与地点：{novelPack.storyBible.setting}</p>
                <p className="text-xs leading-5">故事背景：{novelPack.storyBible.background}</p>
                <p className="text-xs leading-5">核心冲突：{novelPack.storyBible.conflict}</p>
              </section>
              <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
                <div className="text-sm font-semibold">故事圣经</div>
                <p className="mt-2 text-xs leading-5">题材：{novelPack.storyBible.genre}</p>
                <p className="text-xs leading-5">视角：{novelPack.storyBible.pov}</p>
                <p className="text-xs leading-5">文风：{novelPack.storyBible.tone}</p>
                <p className="text-xs leading-5">文风要求：{novelPack.storyBible.styleRules.join('；')}</p>
                <p className="text-xs leading-5">核心卖点：{novelPack.storyBible.sellingPoints.join('；')}</p>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {novelPack.storyBible.characters.map((item) => (
                    <article key={item.name} className="rounded-xl bg-[#faf9f6] p-3">
                      <div className="text-sm font-medium">
                        {item.name} · {item.role}
                      </div>
                      <p className="mt-1 text-xs leading-5">说话方式：{item.speakingStyle}</p>
                      <p className="text-xs leading-5">OOC 禁忌：{item.oocBan}</p>
                    </article>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
                <div className="text-sm font-semibold">伏笔与道具状态表</div>
                <ul className="mt-2 space-y-1 text-xs leading-5">
                  {novelPack.foreshadows.map((item) => (
                    <li key={item.title}>
                      <span className="mr-2 rounded-full bg-[#f5f3ff] px-2 py-0.5 text-[11px] text-[#6d28d9]">{item.status}</span>
                      {item.title}：{item.detail}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-2">
                <div className="text-sm font-semibold">逐章扩写 Prompt 卡</div>
                {novelPack.chapters.length === 0 ? (
                  <p className="text-sm text-[#78716c]">当前主路径还没有成稿。先生成开篇，再导出逐章扩写卡。</p>
                ) : (
                  novelPack.chapters.map((chapter) => (
                    <article key={chapter.chapter} className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-medium">
                          {chapter.title} · {chapter.targetWords}
                        </div>
                        <button
                          className="rounded-full border border-[#e7e5e4] px-2.5 py-1 text-[11px]"
                          onClick={() => copyText(`ch-${chapter.chapter}`, chapter.prompt)}
                        >
                          {copiedKey === `ch-${chapter.chapter}` ? '已复制本章扩写 Prompt' : '一键复制本章扩写 Prompt'}
                        </button>
                      </div>
                      <p className="mt-2 text-xs leading-5">本章目标：{chapter.goal}</p>
                      <p className="text-xs leading-5">情绪弧：{chapter.emotionalArc}</p>
                      <p className="text-xs leading-5">结尾钩子：{chapter.endingHook}</p>
                      <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-[#faf9f6] p-2 text-[11px] leading-5">{chapter.prompt}</pre>
                    </article>
                  ))
                )}
              </section>
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {tab === 'read' ? (
            <>
              <button
                className="rounded-full bg-[#1c1917] px-3 py-1.5 text-sm text-white"
                onClick={() => copyText('read', manuscript)}
              >
                {copiedKey === 'read' ? '已复制' : '复制全部'}
              </button>
              <button
                className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm"
                onClick={() => downloadText(`${project.title}.md`, manuscript, 'text/markdown')}
              >
                下载 Markdown
              </button>
              <button
                className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm"
                onClick={() => downloadText(`${project.title}.txt`, manuscript, 'text/plain')}
              >
                下载 TXT
              </button>
            </>
          ) : (
            <>
              <button
                className="rounded-full bg-[#1c1917] px-3 py-1.5 text-sm text-white"
                onClick={() =>
                  copyText('handoff', project.mode === 'novel' && novelPack ? novelPack.masterPrompt : handoffText)
                }
              >
                {copiedKey === 'handoff' ? '已复制' : copyAllLabel}
              </button>
              <button
                className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm"
                onClick={() =>
                  downloadText(
                    `${project.title}-${project.mode === 'drama' ? '短剧生产包' : '扩写指令包'}.md`,
                    handoffText,
                    'text/markdown',
                  )
                }
              >
                下载 Markdown
              </button>
              <button
                className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm"
                onClick={() =>
                  downloadText(
                    `${project.title}-${project.mode === 'drama' ? '短剧生产包' : '扩写指令包'}.txt`,
                    handoffText,
                    'text/plain',
                  )
                }
              >
                下载 TXT
              </button>
              <button
                className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm"
                onClick={() =>
                  downloadText(
                    `${project.title}-${project.mode === 'drama' ? '短剧生产包' : '扩写指令包'}.json`,
                    handoffJson,
                    'application/json',
                  )
                }
              >
                下载 JSON
              </button>
            </>
          )}
          <button
            className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm"
            onClick={() => downloadText(`${project.title}.json`, exportProjectJson(project), 'application/json')}
          >
            导出项目 JSON
          </button>
          <label className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm">
            导入 JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                const raw = await file.text()
                onImport(importProjectJson(raw))
              }}
            />
          </label>
        </div>
      </div>
    </div>
  )
}
