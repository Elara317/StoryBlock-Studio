import type { EngineKind, Project } from '../types'

type Props = {
  project: Project
  projects: Project[]
  engine: EngineKind
  onOpenEngine: () => void
  onOpenLoop: () => void
  onOpenExport: () => void
  onSwitchProject: (id: string) => void
  onNewBlank: () => void
  onDuplicate: () => void
  onDelete: () => void
}

const ENGINE_LABEL: Record<EngineKind, string> = {
  studio: '极速共创',
  webllm: '本地 WebLLM',
  api: '自定义 API',
}

export function TopBar({
  project,
  projects,
  engine,
  onOpenEngine,
  onOpenLoop,
  onOpenExport,
  onSwitchProject,
  onNewBlank,
  onDuplicate,
  onDelete,
}: Props) {
  return (
    <header className="border-b border-[#e7e5e4] bg-white/85 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 lg:px-5">
        <div className="min-w-[168px]">
          <div className="display text-[22px] leading-none text-[#1c1917]">积木故事工坊</div>
          <div className="mt-1 hidden text-[11px] tracking-[0.16em] text-[#78716c] sm:block">STORYBLOCK STUDIO</div>
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <select
            className="max-w-[220px] rounded-full border border-[#e7e5e4] bg-[#faf9f6] px-3 py-1.5 text-sm"
            value={project.id}
            onChange={(event) => onSwitchProject(event.target.value)}
          >
            {projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
          <button className="rounded-full bg-[#c2410c] px-3 py-1.5 text-sm text-white" onClick={onNewBlank}>
            + 从零原创故事
          </button>
          <button className="hidden rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm sm:inline-flex" onClick={onDuplicate}>
            复制项目
          </button>
          <button className="hidden rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm text-[#9a3412] sm:inline-flex" onClick={onDelete}>
            删除项目
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            className="rounded-full border border-[#e7e5e4] bg-[#faf9f6] px-3 py-1.5 text-sm"
            onClick={onOpenEngine}
          >
            引擎：{ENGINE_LABEL[engine]}
          </button>
          <button className="rounded-full border border-[#e7e5e4] px-3 py-1.5 text-sm" onClick={onOpenLoop}>
            产品闭环
          </button>
          <button className="rounded-full bg-[#c2410c] px-3 py-1.5 text-sm text-white" onClick={onOpenExport}>
            串联成稿
          </button>
        </div>
      </div>
    </header>
  )
}
