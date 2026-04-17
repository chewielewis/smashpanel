import { useState, useEffect, useCallback } from "react";
import { CodeEditor } from "./CodeEditor";
import { SnippetSidebar } from "./SnippetSidebar";
import { ConsoleOutput } from "./ConsoleOutput";
import { evalScript } from "../../lib/extendscript";
import { loadUserSnippets, saveUserSnippets } from "../../lib/storage";
import { BUILTIN_SNIPPETS } from "./builtins";
import type { Snippet, ConsoleEntry } from "./types";
import styles from "./Runner.module.css";

export function Runner() {
  const [code, setCode] = useState(BUILTIN_SNIPPETS[0]?.body ?? "// Write ExtendScript here\napp.project.name;");
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [userSnippets, setUserSnippets] = useState<Snippet[]>([]);
  const [activeId, setActiveId] = useState<string | null>(BUILTIN_SNIPPETS[0]?.id ?? null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    loadUserSnippets().then(setUserSnippets).catch(() => {});
  }, []);

  const run = useCallback(async () => {
    if (running || !code.trim()) return;
    setRunning(true);
    const result = await evalScript(code);
    setEntries((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        timestamp: Date.now(),
        code,
        ...result,
      },
    ]);
    setRunning(false);
  }, [code, running]);

  function handleSelectSnippet(s: Snippet) {
    setCode(s.body);
    setActiveId(s.id);
  }

  function handleSaveSnippet(name: string, category: string, body: string) {
    const snippet: Snippet = {
      id: `user-${Date.now()}`,
      name,
      category,
      body: body || code,
      isBuiltin: false,
    };
    const next = [...userSnippets, snippet];
    setUserSnippets(next);
    saveUserSnippets(next).catch(console.error);
  }

  function handleDeleteSnippet(id: string) {
    const next = userSnippets.filter((s) => s.id !== id);
    setUserSnippets(next);
    saveUserSnippets(next).catch(console.error);
  }

  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        <SnippetSidebar
          builtins={BUILTIN_SNIPPETS}
          userSnippets={userSnippets}
          activeId={activeId}
          onSelect={handleSelectSnippet}
          onDelete={handleDeleteSnippet}
          onSave={handleSaveSnippet}
        />
        <div className={styles.editorCol}>
          <div className={styles.editorArea}>
            <CodeEditor value={code} onChange={setCode} onRun={run} />
          </div>
          <div className={styles.runBar}>
            <span className="text-3" style={{ fontSize: 10 }}>Ctrl+Enter to run</span>
            <button
              className="btn btn-primary"
              onClick={run}
              disabled={running || !code.trim()}
            >
              {running ? "Running…" : "▶ Run"}
            </button>
          </div>
        </div>
      </div>

      <ConsoleOutput entries={entries} onClear={() => setEntries([])} />
    </div>
  );
}
