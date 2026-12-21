import { sanitizePersistedState, type AppPersistedState } from './adaptive';
import { sanitizeExamAttempt } from './examEngine';

export const BACKUP_FORMAT = 'ki-lernstudio-backup';
export const BACKUP_VERSION = 1;

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: number;
  state: AppPersistedState;
}

export interface BackupPreview {
  exportedAt: number;
  doneLessons: number;
  mistakes: number;
  caseDrafts: number;
  pythonDone: number;
  pythonCodeEntries: number;
  hasRunningExam: boolean;
  hasFinishedExam: boolean;
}

export function createBackup(state: AppPersistedState, now = Date.now()): BackupEnvelope {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now, state };
}

/** Validates a parsed backup file. Returns the sanitized state, or null when the file must not be applied. */
export function parseBackup(raw: unknown, validLessonIds: Set<string>): AppPersistedState | null {
  if (!raw || typeof raw !== 'object') return null;
  const env = raw as Record<string, unknown>;
  if (env.format !== BACKUP_FORMAT) return null;
  if (env.version !== BACKUP_VERSION) return null;
  if (!env.state || typeof env.state !== 'object') return null;
  const state = sanitizePersistedState(env.state, validLessonIds);
  state.examAttempt = sanitizeExamAttempt(state.examAttempt);
  state.examFinishedAttempt = sanitizeExamAttempt(state.examFinishedAttempt);
  return state;
}

export function backupPreview(state: AppPersistedState): BackupPreview {
  return {
    exportedAt: 0,
    doneLessons: state.doneLessons.length,
    mistakes: state.mistakes.length,
    caseDrafts: Object.keys(state.caseDrafts).length,
    pythonDone: state.pythonDone.length,
    pythonCodeEntries: Object.keys(state.pythonCode).length,
    hasRunningExam: state.examAttempt !== null,
    hasFinishedExam: state.examFinishedAttempt !== null,
  };
}

export function previewBackup(raw: unknown, validLessonIds: Set<string>): BackupPreview | null {
  if (!raw || typeof raw !== 'object') return null;
  const env = raw as Record<string, unknown>;
  const state = parseBackup(raw, validLessonIds);
  if (!state) return null;
  return {
    ...backupPreview(state),
    exportedAt: typeof env.exportedAt === 'number' ? env.exportedAt : 0,
  };
}
