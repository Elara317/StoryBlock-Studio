import { useEffect, useMemo, useRef, useState } from 'react'
import { CenterStage } from './components/CenterStage'
import { LeftPanel } from './components/LeftPanel'
import { EngineModal, ExportModal, LoopModal } from './components/Modals'
import { OriginalStoryModal } from './components/OriginalStoryModal'
import { RightPanel } from './components/RightPanel'
import { TopBar } from './components/TopBar'
import { openingIntroText } from './engine/prologue'
import { runGeneration } from './engine/run'
import { buildBranches } from './engine/studio'
import { mashupProject } from './data/mashup'
import { pathNodesOf, validatePath } from './engine/validate'
import { getLoadedModelId, loadWebllmModel, unloadWebllm } from './engine/webllm'
import {
  loadApiSettings,
  loadCurrentId,
  loadEngine,
  loadProjects,
  loadWebllmModel as loadSavedModel,
  saveApiSettings,
  saveCurrentId,
  saveEngine,
  saveProjects,
  saveWebllmModel,
} from './lib/storage'
import {
  applyGeneration,
  applySuggestion,
  chooseBranch,
  cloneProject,
  createFromTemplate,
  createManualScene,
  createOriginalProject,
  cycleForeshadow,
  removeCharacter,
  selectNode,
  switchMode,
  toggleInject,
  updateSceneText,
  upsertCharacter,
  upsertForeshadow,
} from './store/projectOps'
import type { ApiSettings, BranchOption, EngineKind, Mode, Project } from './types'

type MobileTab = 'blocks' | 'stage' | 'check'
type ViewMode = 'read' | 'tree' | 'split'

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() => loadProjects())
  const [currentId, setCurrentId] = useState<string>(() => loadCurrentId() || loadProjects()[0].id)
  const [engine, setEngine] = useState<EngineKind>(() => loadEngine())
  const [api, setApi] = useState<ApiSettings>(() => loadApiSettings())
  const [webllmModel, setWebllmModel] = useState(() => loadSavedModel())
  const [view, setView] = useState<ViewMode>('read')
  const [mobileTab, setMobileTab] = useState<MobileTab>('stage')
  const [generating, setGenerating] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [customPrompt, setCustomPrompt] = useState('')
  const [note, setNote] = useState('')
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [engineOpen, setEngineOpen] = useState(false)
  const [engineTab, setEngineTab] = useState<EngineKind>('studio')
  const [loopOpen, setLoopOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [originalOpen, setOriginalOpen] = useState(false)
  const [loadingModel, setLoadingModel] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressText, setProgressText] = useState('')
  const [loadedModel, setLoadedModel] = useState<string | null>(getLoadedModelId())
  const abortRef = useRef<AbortController | null>(null)

  const project = projects.find((item) => item.id === currentId) ?? projects[0]
  const pathNodes = useMemo(() => pathNodesOf(project), [project])
  const validation = useMemo(() => validatePath(project, pathNodes), [project, pathNodes])

  useEffect(() => {
    saveProjects(projects)
  }, [projects])

  useEffect(() => {
    saveCurrentId(currentId)
  }, [currentId])

  useEffect(() => {
    saveEngine(engine)
  }, [engine])

  useEffect(() => {
    saveApiSettings(api)
  }, [api])

  useEffect(() => {
    saveWebllmModel(webllmModel)
  }, [webllmModel])

  function patchProject(next: Project) {
    setProjects((prev) => prev.map((item) => (item.id === next.id ? { ...next, updatedAt: Date.now() } : item)))
  }

  function rerollBranches() {
    const selected = project.nodes.find((node) => node.id === project.selectedNodeId)
    if (!selected) return
    const branches = buildBranches(project, selected.text, Date.now(), Date.now() % 97)
    patchProject({
      ...project,
      nodes: project.nodes.map((node) => (node.id === selected.id ? { ...node, branches } : node)),
      pendingInstruction: '',
      pendingBranchTitle: '',
      pendingBeatType: '',
    })
    setCustomPrompt('')
  }

  function replaceCurrent(next: Project) {
    setProjects((prev) => {
      const exists = prev.some((item) => item.id === next.id)
      return exists ? prev.map((item) => (item.id === next.id ? next : item)) : [...prev, next]
    })
    setCurrentId(next.id)
    setCompareIds([])
    setCustomPrompt('')
    setNote('')
  }

  async function generate(options?: { regenerate?: boolean }) {
    if (generating) return
    const selected = project.nodes.find((node) => node.id === project.selectedNodeId) ?? null
    const isOpening = project.nodes.length === 0
    const instruction =
      customPrompt.trim() ||
      project.pendingInstruction ||
      (isOpening ? '' : '顺着当前冲突继续推进，并在结尾留下新的钩子。')
    const parent = options?.regenerate ? (selected?.parentId ? project.nodes.find((node) => node.id === selected.parentId) ?? null : null) : selected
    const requestProject = project

    setGenerating(true)
    setStreamingText(isOpening && engine !== 'studio' ? `${openingIntroText(project)}\n\n` : '')
    setNote('')
    setView('read')
    setMobileTab('stage')
    abortRef.current = new AbortController()

    try {
      const result = await runGeneration({
        engine,
        api,
        webllmModel,
        signal: abortRef.current.signal,
        request: {
          project: requestProject,
          parent: isOpening ? null : parent,
          instruction,
          branchTitle: customPrompt.trim() ? '自写剧情' : project.pendingBranchTitle || (isOpening ? '开篇' : '继续推演'),
          beatType: customPrompt.trim() ? '自写剧情' : project.pendingBeatType,
          regenerateNodeId: options?.regenerate ? selected?.id : undefined,
        },
        onToken: (chunk) => setStreamingText((prev) => prev + chunk),
      })

      const parentId = options?.regenerate ? selected?.parentId ?? null : isOpening ? null : selected?.id ?? null
      const next = applyGeneration(requestProject, parentId, result, {
        instruction,
        branchTitle: customPrompt.trim() ? '自写剧情' : project.pendingBranchTitle || (isOpening ? '开篇' : '继续推演'),
        beatType: customPrompt.trim() ? '自写剧情' : project.pendingBeatType,
        regenerateNodeId: options?.regenerate ? selected?.id : undefined,
      })
      patchProject(next)
      setCustomPrompt('')
      setNote(result.note ?? '')
      if (result.usedFallback && engine !== 'studio' && result.text) {
        setStreamingText(result.text)
      }
    } catch (error) {
      setNote(error instanceof Error ? error.message : '生成中断')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopBar
        project={project}
        projects={projects}
        engine={engine}
        onOpenEngine={() => {
          setEngineTab(engine)
          setEngineOpen(true)
        }}
        onOpenLoop={() => setLoopOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onSwitchProject={(id) => {
          setCurrentId(id)
          setCompareIds([])
          setNote('')
        }}
        onNewBlank={() => setOriginalOpen(true)}
        onDuplicate={() => replaceCurrent(cloneProject(project))}
        onDelete={() => {
          if (projects.length === 1) {
            const fresh = createFromTemplate('standin')
            setProjects([fresh])
            setCurrentId(fresh.id)
            return
          }
          const next = projects.filter((item) => item.id !== project.id)
          setProjects(next)
          setCurrentId(next[0].id)
        }}
      />

      <div className="hidden min-h-0 flex-1 lg:grid lg:grid-cols-[300px_minmax(0,1fr)_300px]">
        <div className="min-h-0 border-r border-[#e7e5e4]">
          <LeftPanel
            project={project}
            onMode={(mode: Mode) => patchProject(switchMode(project, mode))}
            onLoadTemplate={(id) => replaceCurrent(createFromTemplate(id))}
            onMashup={() => replaceCurrent(mashupProject())}
            onOpenOriginal={() => setOriginalOpen(true)}
            onChange={patchProject}
            onUpsertCharacter={(character) => patchProject(upsertCharacter(project, character))}
            onRemoveCharacter={(id) => patchProject(removeCharacter(project, id))}
            onToggleInject={(id) => patchProject(toggleInject(project, id))}
            onCycleForeshadow={(id) => patchProject(cycleForeshadow(project, id))}
            onUpsertForeshadow={(item) => patchProject(upsertForeshadow(project, item))}
          />
        </div>
        <div className="min-h-0">
          <CenterStage
            project={project}
            view={view}
            streamingText={streamingText}
            generating={generating}
            customPrompt={customPrompt}
            compareIds={compareIds}
            note={note}
            onView={setView}
            onGenerate={() => void generate()}
            onRegenerate={() => void generate({ regenerate: true })}
            onEdit={(text) => {
              if (!project.selectedNodeId) return
              patchProject(updateSceneText(project, project.selectedNodeId, text))
            }}
            onChooseBranch={(branch: BranchOption) => {
              patchProject(chooseBranch(project, branch))
              setCustomPrompt(branch.instruction)
            }}
            onCustomPrompt={setCustomPrompt}
            onSelectNode={(id) => patchProject(selectNode(project, id))}
            onToggleCompare={(id) =>
              setCompareIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(-2)))
            }
            onRerollBranches={rerollBranches}
            onChange={patchProject}
            onManualWrite={() => {
              if (generating) return
              patchProject(createManualScene(project))
              setView('read')
            }}
          />
        </div>
        <div className="min-h-0 border-l border-[#e7e5e4]">
          <RightPanel
            project={project}
            pathNodes={pathNodes}
            validation={validation}
            onApply={(suggestion) => {
              patchProject(applySuggestion(project, suggestion))
              setCustomPrompt(suggestion)
              setMobileTab('stage')
            }}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:hidden">
        <div className="min-h-0 flex-1 overflow-hidden">
          {mobileTab === 'blocks' && (
            <LeftPanel
              project={project}
              onMode={(mode: Mode) => patchProject(switchMode(project, mode))}
              onLoadTemplate={(id) => replaceCurrent(createFromTemplate(id))}
              onMashup={() => replaceCurrent(mashupProject())}
              onOpenOriginal={() => setOriginalOpen(true)}
              onChange={patchProject}
              onUpsertCharacter={(character) => patchProject(upsertCharacter(project, character))}
              onRemoveCharacter={(id) => patchProject(removeCharacter(project, id))}
              onToggleInject={(id) => patchProject(toggleInject(project, id))}
              onCycleForeshadow={(id) => patchProject(cycleForeshadow(project, id))}
              onUpsertForeshadow={(item) => patchProject(upsertForeshadow(project, item))}
            />
          )}
          {mobileTab === 'stage' && (
            <CenterStage
              project={project}
              view={view}
              streamingText={streamingText}
              generating={generating}
              customPrompt={customPrompt}
              compareIds={compareIds}
              note={note}
              onView={setView}
              onGenerate={() => void generate()}
              onRegenerate={() => void generate({ regenerate: true })}
              onEdit={(text) => {
                if (!project.selectedNodeId) return
                patchProject(updateSceneText(project, project.selectedNodeId, text))
              }}
              onChooseBranch={(branch: BranchOption) => {
                patchProject(chooseBranch(project, branch))
                setCustomPrompt(branch.instruction)
              }}
              onCustomPrompt={setCustomPrompt}
              onSelectNode={(id) => patchProject(selectNode(project, id))}
              onToggleCompare={(id) =>
                setCompareIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(-2)))
              }
              onRerollBranches={rerollBranches}
              onChange={patchProject}
              onManualWrite={() => {
                if (generating) return
                patchProject(createManualScene(project))
                setView('read')
                setMobileTab('stage')
              }}
            />
          )}
          {mobileTab === 'check' && (
            <RightPanel
              project={project}
              pathNodes={pathNodes}
              validation={validation}
              onApply={(suggestion) => {
                patchProject(applySuggestion(project, suggestion))
                setCustomPrompt(suggestion)
                setMobileTab('stage')
              }}
            />
          )}
        </div>
        <nav className="grid grid-cols-3 border-t border-[#e7e5e4] bg-white">
          {(
            [
              ['blocks', '积木台'],
              ['stage', '共创舞台'],
              ['check', '剧情体检'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              className={`py-3 text-sm ${mobileTab === id ? 'text-[#c2410c]' : 'text-[#78716c]'}`}
              onClick={() => setMobileTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <EngineModal
        open={engineOpen}
        engine={engine}
        tab={engineTab}
        api={api}
        webllmModel={webllmModel}
        loadedModel={loadedModel}
        progressText={progressText}
        progress={progress}
        loading={loadingModel}
        onClose={() => setEngineOpen(false)}
        onTab={setEngineTab}
        onActivate={setEngine}
        onApi={setApi}
        onModel={setWebllmModel}
        onLoad={() => {
          setLoadingModel(true)
          setProgress(0)
          void loadWebllmModel(webllmModel, (report) => {
            setProgress(report.progress)
            setProgressText(report.text)
          })
            .then((loaded) => {
              setLoadedModel(loaded.modelId)
              setEngine('webllm')
            })
            .catch((error: unknown) => {
              setProgressText(error instanceof Error ? error.message : '模型加载失败')
            })
            .finally(() => setLoadingModel(false))
        }}
        onUnload={() => {
          void unloadWebllm().then(() => setLoadedModel(null))
        }}
      />
      <LoopModal open={loopOpen} onClose={() => setLoopOpen(false)} />
      <OriginalStoryModal
        open={originalOpen}
        defaultMode={project.mode}
        onClose={() => setOriginalOpen(false)}
        onCreate={(input) => {
          replaceCurrent(createOriginalProject(input))
          setOriginalOpen(false)
          setView('read')
          setMobileTab('stage')
        }}
      />
      <ExportModal
        key={`${project.id}-${project.mode}-${exportOpen ? 'open' : 'closed'}`}
        open={exportOpen}
        project={project}
        onClose={() => setExportOpen(false)}
        onImport={(next) => {
          replaceCurrent({ ...next, id: `${next.id}_${Date.now()}` })
          setExportOpen(false)
        }}
      />
    </div>
  )
}
