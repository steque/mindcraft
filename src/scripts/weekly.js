import { loadTool, saveTool } from './store.js';

const TOOL = 'weekly-practice';

export function loadWeeklyState() {
  const state = loadTool(TOOL, { completed: {}, notes: {} });
  return {
    completed: state && typeof state.completed === 'object' && state.completed ? state.completed : {},
    notes: state && typeof state.notes === 'object' && state.notes ? state.notes : {},
    steps: state && typeof state.steps === 'object' && state.steps ? state.steps : {},
    updatedAt: state && state.updatedAt ? state.updatedAt : null
  };
}

export function saveWeeklyState(state) {
  return saveTool(TOOL, { ...state, updatedAt: Date.now() });
}

export function isWeekDone(weekKey, state = loadWeeklyState()) {
  return Boolean(state.completed && state.completed[weekKey]);
}

export function setWeekDone(weekKey, done) {
  const state = loadWeeklyState();
  if (done) state.completed[weekKey] = true;
  else delete state.completed[weekKey];
  saveWeeklyState(state);
  return state;
}

export function setWeekNote(weekKey, note) {
  const state = loadWeeklyState();
  const text = String(note || '').trim();
  if (text) state.notes[weekKey] = text;
  else delete state.notes[weekKey];
  saveWeeklyState(state);
  return state;
}
