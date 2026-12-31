import type { PathValidation, Project, SceneNode } from '../types'

type Props = {
  project: Project
  pathNodes: SceneNode[]
  validation: PathValidation
  onApply: (suggestion: string) => void
}

function Curve({ nodes }: { nodes: SceneNode[] }) {
  const width = 280
  const height = 140
  const pad = 16
  const series = [
    { key: 'conflict' as const, color: '#c2410c', label: '冲突' },
    { key: 'tension' as const, color: '#b45309', label: '张力' },
    { key: 'hook' as const, color: '#6d28d9', label: '钩子' },
  ]

  const point = (index: number, value: number) => {
    const x = pad + (nodes.length <= 1 ? 0 : (index * (width - pad * 2)) / (nodes.length - 1))
    const y = height - pad - (value / 100) * (height - pad * 2)
    return `${x},${y}`
  }

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        {[0, 50, 100].map((tick) => {
          const y = height - pad - (tick / 100) * (height - pad * 2)
          return <line key={tick} x1={pad} x2={width - pad} y1={y} y2={y} stroke="#f5f5f4" />
        })}
        {series.map((item) => (
          <polyline
            key={item.key}
            fill="none"
            stroke={item.color}
            strokeWidth="2"
            points={nodes.map((node, index) => point(index, node.scores[item.key])).join(' ')}
          />
        ))}
      </svg>
      <div className="mt-1 flex gap-3 text-[11px] text-[#78716c]">
        {series.map((item) => (
          <span key={item.key} className="flex items-center gap-1">
            <i className="inline-block h-2 w-2 rounded-full" style={{ background: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function RightPanel({ project, pathNodes, validation, onApply }: Props) {
  const latest = pathNodes[pathNodes.length - 1]
  return (
    <aside className="scroll-thin flex h-full flex-col gap-3 overflow-auto p-3">
      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3 shadow-[var(--shadow)]">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="serif text-lg">效果验证</h2>
          <span className="text-[11px] text-[#78716c]">体检</span>
        </div>
        <p className="text-xs leading-5 text-[#78716c]">沿当前主路径绘制冲突、张力与结尾钩子。</p>
        {pathNodes.length === 0 ? (
          <div className="mt-3 rounded-xl bg-[#faf9f6] p-4 text-sm text-[#78716c]">生成第一幕后，曲线会从这里长出来。</div>
        ) : (
          <div className="mt-3">
            <Curve nodes={pathNodes} />
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
        <h3 className="text-sm font-semibold">本幕分数</h3>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {[
            ['冲突', latest?.scores.conflict ?? 0],
            ['张力', latest?.scores.tension ?? 0],
            ['钩子', latest?.scores.hook ?? 0],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-[#faf9f6] py-2">
              <div className="text-lg font-semibold">{value}</div>
              <div className="text-[11px] text-[#78716c]">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
        <h3 className="text-sm font-semibold">人设一致性</h3>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#f5f5f4]">
          <div className="h-full bg-[#3d4f8f]" style={{ width: `${validation.consistency}%` }} />
        </div>
        <p className="mt-1 text-xs text-[#78716c]">{validation.consistency} / 100</p>
      </section>

      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
        <h3 className="text-sm font-semibold">伏笔回收</h3>
        <p className="mt-1 text-xs text-[#78716c]">
          已埋设 {validation.planted} · 已回收 {validation.paid} · 共 {validation.totalForeshadows} · 回收率 {validation.payoffRate}%
        </p>
        <div className="mt-2 space-y-1">
          {project.foreshadows.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <span>{item.title}</span>
              <span className="text-[#6d28d9]">
                {item.status === 'paid' ? '已回收' : item.status === 'planted' ? '已埋设' : '未埋设'}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#e7e5e4] bg-white p-3">
        <h3 className="mb-2 text-sm font-semibold">逻辑体检卡片</h3>
        <div className="space-y-2">
          {validation.issues.map((issue) => (
            <article
              key={issue.id}
              className={`rounded-xl p-2 ${
                issue.level === 'risk' ? 'bg-[#fff1f2]' : issue.level === 'warn' ? 'bg-[#fffbeb]' : 'bg-[#f0fdf4]'
              }`}
            >
              <div className="text-sm font-medium">{issue.title}</div>
              <p className="mt-1 text-xs leading-5 text-[#57534e]">{issue.detail}</p>
              <button
                className="mt-2 rounded-full border border-[#e7e5e4] bg-white px-2 py-1 text-[11px]"
                onClick={() => onApply(issue.suggestion)}
              >
                应用优化方向
              </button>
            </article>
          ))}
        </div>
      </section>
    </aside>
  )
}
