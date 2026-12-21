import type { PythonExercise } from '../types/learning';
import { gradePythonOutput, type PythonRunResult } from './pythonSimulator';

/**
 * Replaces top-level assignments like `x = 80` with new literal values.
 * Returns null when a variable has no assignment to replace (the check case
 * cannot be applied honestly, so the caller must treat it as a failure).
 */
export function replaceAssignments(
  code: string,
  assignments: Record<string, string | number>
): string | null {
  let out = code;
  for (const [name, value] of Object.entries(assignments)) {
    const pattern = new RegExp(`(^|\\n)([ \\t]*)${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*=[^=\\n]*`, 'g');
    if (!pattern.test(out)) return null;
    pattern.lastIndex = 0;
    out = out.replace(pattern, `$1$2${name} = ${typeof value === 'number' ? String(value) : value}`);
  }
  return out;
}

export interface PythonCaseResult {
  label: string;
  pass: boolean;
  output: string;
  error: string | null;
  missing: string[];
}

export interface PythonGradeResult {
  pass: boolean;
  cases: PythonCaseResult[];
}

export type PythonRunner = (code: string) => Promise<PythonRunResult>;

/**
 * Grades a Python exercise by running the base code AND every extra
 * testCase with changed starter values. A solution that only prints the
 * expected constant fails the changed cases. `runner` is injected so tests
 * can use the local simulator while the UI can use real Pyodide.
 */
export async function gradePythonExercise(
  code: string,
  exercise: PythonExercise,
  runner: PythonRunner
): Promise<PythonGradeResult> {
  const cases: PythonCaseResult[] = [];
  const runOne = async (label: string, source: string, expected: string[]): Promise<PythonCaseResult> => {
    const res = await runner(source);
    if (res.error) {
      return { label, pass: false, output: res.output, error: res.error.message, missing: expected };
    }
    const graded = gradePythonOutput(res.output, expected);
    return { label, pass: graded.pass, output: res.output, error: null, missing: graded.missing };
  };

  cases.push(await runOne('Gegebene Aufgabe', code, exercise.expected));
  for (const tc of exercise.testCases ?? []) {
    const mutated = replaceAssignments(code, tc.assignments);
    if (mutated === null) {
      cases.push({ label: tc.label, pass: false, output: '', error: 'Eingabe-Variable(n) im Code nicht gefunden – Berechnung nicht nachprüfbar.', missing: tc.expected });
      continue;
    }
    cases.push(await runOne(tc.label, mutated, tc.expected));
  }
  return { pass: cases.every((c) => c.pass), cases };
}
