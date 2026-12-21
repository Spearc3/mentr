import type { Candidate, Path } from './types'
import { stepsIn, type Owner } from './plan'

export type StageId = 'profile' | 'matches' | 'apply' | 'visa' | 'prepare' | 'arrive' | 'ready'
export const STAGES: StageId[] = ['profile', 'matches', 'apply', 'visa', 'prepare', 'arrive', 'ready']

export interface Task { id: string; owner: Owner }
type TaskStage = 'apply' | 'visa' | 'prepare' | 'arrive'

const isTaskStage = (s: StageId): s is TaskStage =>
  s === 'apply' || s === 'visa' || s === 'prepare' || s === 'arrive'

/** The plan steps that make up one stage. Steps before applying never block a stage. */
export function stageTasks(c: Candidate, s: StageId): Task[] {
  return c.profile.path && isTaskStage(s) ? stepsIn(c.profile, s).map(x => ({ id: x.id, owner: x.owner })) : []
}

/** Routes with openings to choose from. Family reunion and visits have none. */
export const hasOptions = (p: Path | null | undefined) => p !== 'family' && p !== 'visit'

/** The stages this person goes through: no options stage, and no empty step stages, where they do not apply. */
export function stagesFor(c: Candidate): StageId[] {
  return STAGES.filter(s => (s === 'matches' ? hasOptions(c.profile.path) : !isTaskStage(s) || stageTasks(c, s).length > 0))
}

/** Single source of truth for "where is this person". */
export function currentStage(c: Candidate): StageId {
  if (c.status === 'draft' || c.status === 'changes') return 'profile'
  if (!c.chosen && hasOptions(c.profile.path)) return 'matches'
  for (const s of ['apply', 'visa', 'prepare', 'arrive'] as const) {
    if (stageTasks(c, s).some(x => !c.tasks[x.id])) return s
  }
  return 'ready'
}

export function journeyProgress(c: Candidate): number {
  const all = stagesFor(c)
  return all.indexOf(currentStage(c)) / (all.length - 1)
}

/**
 * The stage whose arrival should be shown as a moment, or null. `seen` is the last
 * stage the candidate was shown. Moving back is never announced, and the last
 * stage has its own screen.
 */
export function arrival(seen: StageId, current: StageId): StageId | null {
  if (current === 'ready') return null
  const a = STAGES.indexOf(current)
  const b = STAGES.indexOf(seen)
  return a > b ? current : null
}
