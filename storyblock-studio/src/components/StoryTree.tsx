import type { Project, SceneNode } from '../types'

type Props = {
  project: Project
  compareIds: string[]
  onSelect: (id: string) => void
  onToggleCompare: (id: string) => void
}

type Laid = SceneNode & { x: number; y: number }

function layout(project: Project): Laid[] {
  const roots = project.nodes.filter((node) => node.parentId === null)
  const placed: Laid[] = []
  let cursor = 0

  const walk = (node: SceneNode, depth: number): number => {
    const kids = project.nodes.filter((item) => item.parentId === node.id)
    if (kids.length === 0) {
      const x = cursor
      cursor += 1
      placed.push({ ...node, x, y: depth })
      return x
    }
    const xs = kids.map((kid) => walk(kid, depth + 1))
    const x = xs.reduce((sum, value) => sum + value, 0) / xs.length
    placed.push({ ...node, x, y: depth })
    return x
  }

  roots.forEach((root) => walk(root, 1))
  return placed
}

export function StoryTree({ project, compareIds, onSelect, onToggleCompare }: Props) {
  const nodes = layout(project)
  const width = Math.max(640, (Math.max(1, ...nodes.map((node) => node.x + 1)) || 1) * 180)
  const height = Math.max(280, (Math.max(1, ...nodes.map((node) => node.y + 1)) || 1) * 120 + 40)
  const byId = new Map(nodes.map((node) => [node.id, node]))

  return (
    <div className="scroll-thin h-full overflow-auto rounded-2xl border border-[#e7e5e4] bg-white p-3">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="serif text-lg">多分支剧情树</h3>
          <p className="text-xs text-[#78716c]">点击节点回到该幕；勾选两个节点可并排对照。</p>
        </div>
      </div>
      {nodes.length === 0 ? (
        <div className="rounded-xl bg-[#faf9f6] p-6 text-sm text-[#78716c]">生成开篇后，这里会长出第一根枝干。</div>
      ) : (
        <svg width={width} height={height} className="min-w-full">
          <rect x={width / 2 - 70} y={12} width={140} height={36} rx={10} fill="#1c1917" />
          <text x={width / 2} y={35} textAnchor="middle" fill="white" fontSize="12">
            故事前提
          </text>
          {nodes
            .filter((node) => node.parentId === null)
            .map((node) => (
              <line
                key={`root-${node.id}`}
                x1={width / 2}
                y1={48}
                x2={node.x * 180 + 90}
                y2={node.y * 120 + 20}
                stroke="#d6d3d1"
              />
            ))}
          {nodes.map((node) => {
            if (!node.parentId) return null
            const parent = byId.get(node.parentId)
            if (!parent) return null
            return (
              <line
                key={`e-${node.id}`}
                x1={parent.x * 180 + 90}
                y1={parent.y * 120 + 78}
                x2={node.x * 180 + 90}
                y2={node.y * 120 + 20}
                stroke={project.activePath.includes(node.id) ? '#c2410c' : '#d6d3d1'}
                strokeWidth={project.activePath.includes(node.id) ? 2.4 : 1.2}
              />
            )
          })}
          {nodes.map((node) => {
            const active = project.activePath.includes(node.id)
            const selected = project.selectedNodeId === node.id
            return (
              <g
                key={node.id}
                transform={`translate(${node.x * 180 + 20}, ${node.y * 120 + 20})`}
                className="cursor-pointer"
                onClick={() => onSelect(node.id)}
              >
                <rect
                  width={140}
                  height={70}
                  rx={12}
                  fill={selected ? '#fff7ed' : '#faf9f6'}
                  stroke={active ? '#c2410c' : '#e7e5e4'}
                  strokeWidth={selected ? 2 : 1}
                />
                <text x={10} y={20} fontSize="11" fill="#1c1917" pointerEvents="none">
                  {node.title.slice(0, 12)}
                </text>
                <text x={10} y={38} fontSize="10" fill="#78716c" pointerEvents="none">
                  {node.beatType} · 钩子 {node.scores.hook}
                </text>
                <text
                  x={10}
                  y={56}
                  fontSize="10"
                  fill="#6d28d9"
                  className="cursor-pointer"
                  onClick={(event) => {
                    event.stopPropagation()
                    onToggleCompare(node.id)
                  }}
                >
                  {compareIds.includes(node.id) ? '已选对照' : '加入对照'}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
