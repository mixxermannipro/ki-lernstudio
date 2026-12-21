import type { PythonRunResult } from './pythonSimulator';

/**
 * Real Python execution in the browser via Pyodide (CPython compiled to WebAssembly).
 * Loaded lazily from the jsDelivr CDN on first use. If the CDN is unreachable,
 * callers must fall back to the local Mini-Python simulator (pythonSimulator.ts).
 */

export const PYODIDE_VERSION = '0.26.4';
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

type PyodideInterface = {
  runPythonAsync: (code: string) => Promise<unknown>;
  loadPackagesFromImports: (code: string) => Promise<void>;
  setStdout: (options: { batched: (line: string) => void }) => void;
  setStderr: (options: { batched: (line: string) => void }) => void;
};

declare global {
  interface Window {
    loadPyodide?: (options: { indexURL: string }) => Promise<PyodideInterface>;
  }
}

let pyodidePromise: Promise<PyodideInterface> | null = null;
let stdoutBuffer: string[] = [];
let stderrBuffer: string[] = [];

/** Drops the cached runtime so the next run loads a fresh Pyodide (used after timeout/abort). */
export function resetPyodideRuntime(): void {
  pyodidePromise = null;
  stdoutBuffer = [];
  stderrBuffer = [];
}

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-pyodide-src="${src}"]`);
    if (existing) {
      if ((existing as HTMLScriptElement).dataset.loaded === '1') resolve();
      else {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Pyodide-Skript konnte nicht geladen werden.')), { once: true });
      }
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.dataset.pyodideSrc = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => reject(new Error('Pyodide-Skript konnte nicht geladen werden.'));
    document.head.appendChild(script);
  });
}

export function loadPyodideRuntime(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadScriptOnce(`${PYODIDE_INDEX_URL}pyodide.js`);
      if (typeof window.loadPyodide !== 'function') {
        throw new Error('Pyodide wurde nicht initialisiert.');
      }
      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      pyodide.setStdout({
        batched: (line: string) => {
          stdoutBuffer.push(line);
        },
      });
      pyodide.setStderr({
        batched: (line: string) => {
          stderrBuffer.push(line);
        },
      });
      return pyodide;
    })().catch((error: unknown) => {
      // Allow a later retry after a transient network failure.
      pyodidePromise = null;
      throw error;
    });
  }
  return pyodidePromise;
}

/**
 * Runs real Python. Rejects on load failure so the caller can fall back to the
 * simulator. A timeout returns a PythonRunResult with a TimeoutError instead of
 * hanging forever (Pyodide cannot be interrupted mid-run; the background run
 * finishes on its own).
 */
export async function runPythonReal(
  source: string,
  timeoutMs = 15000
): Promise<PythonRunResult> {
  const pyodide = await loadPyodideRuntime();
  stdoutBuffer = [];
  stderrBuffer = [];

  const run = (async () => {
    await pyodide.loadPackagesFromImports(source);
    await pyodide.runPythonAsync(source);
  })();

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timeoutId = setTimeout(() => reject(new Error('Timeout')), timeoutMs);
  });

  try {
    await Promise.race([run, timeout]);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Timeout') {
      // The background run cannot be interrupted mid-flight; reset the cached
      // runtime so the next run starts from a clean interpreter instead of
      // reusing a possibly wedged one.
      resetPyodideRuntime();
      return {
        output: stdoutBuffer.join('\n'),
        error: { kind: 'TimeoutError', line: null, message: 'Zeitlimit überschritten. Schleife endlos? Bitte den Code prüfen. Die Runtime wurde zurückgesetzt.' },
      };
    }
    const message = error instanceof Error ? error.message : String(error);
    const firstLine = message.split('\n')[0] ?? message;
    const lineMatch = /line (\d+)/.exec(message);
    return {
      output: stdoutBuffer.join('\n'),
      error: {
        kind: 'PythonError',
        line: lineMatch ? Number(lineMatch[1]) : null,
        message: stderrBuffer.length > 0 ? stderrBuffer.join('\n') : firstLine,
      },
    };
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }

  return { output: stdoutBuffer.join('\n'), error: null };
}
