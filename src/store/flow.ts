import { create } from 'zustand'
import type { CategoryId } from '../lib/categories'

export type Step = 'welcome' | 'eligibility' | 'wealth' | 'amounts' | 'debts' | 'result' | 'give' | 'gave' | 'dashboard'
/** The steps counted in the progress line. Giving and the dashboard come after them. */
export const STEPS: Step[] = ['welcome', 'eligibility', 'wealth', 'amounts', 'debts', 'result']

export type Question = 'adult' | 'owner' | 'year'
export const QUESTIONS: Question[] = ['adult', 'owner', 'year']

interface Flow {
  step: Step
  answers: Partial<Record<Question, boolean>>
  picked: CategoryId[]
  goTo: (step: Step) => void
  answer: (question: Question, value: boolean) => void
  toggle: (id: CategoryId) => void
  clearPicked: () => void
  load: (picked: CategoryId[], yearComplete: boolean) => void
  reset: () => void
}

export const useFlow = create<Flow>()((set) => ({
  step: 'welcome',
  answers: {},
  picked: [],
  goTo: (step) => set({ step }),
  answer: (question, value) => set((s) => ({ answers: { ...s.answers, [question]: value } })),
  toggle: (id) =>
    set((s) => ({
      picked: s.picked.includes(id) ? s.picked.filter((p) => p !== id) : [...s.picked, id],
    })),
  clearPicked: () => set({ picked: [] }),
  load: (picked, yearComplete) => set({ step: 'amounts', picked, answers: { adult: true, owner: true, year: yearComplete } }),
  reset: () => set({ step: 'welcome', answers: {}, picked: [] }),
}))
