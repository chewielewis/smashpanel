import { useRef, useEffect } from "react";
import type { ConsoleEntry } from "./types";
import styles from "./ConsoleOutput.module.css";

type Props = {
  entries: ConsoleEntry[];
  onClear: () => void;
};

export function ConsoleOutput({ entries, onClear }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  return (
    <div className={styles.pane}>
      <div className={styles.toolbar}>
        <span className={styles.label}>Output</span>
        {entries.length > 0 && (
          <button className={`btn ${styles.clearBtn}`} onClick={onClear}>
            Clear
          </button>
        )}
      </div>
      <div className={styles.scroll}>
        {entries.length === 0 && (
          <p className={styles.empty}>Ctrl+Enter to run · results appear here</p>
        )}
        {entries.map((e) => (
          <div key={e.id} className={styles.entry}>
            <div className={styles.entryMeta}>
              <span className={`mono ${styles.codeSnip}`}>{truncate(e.code, 60)}</span>
              <span className={styles.dur}>{e.durationMs}ms</span>
            </div>
            {e.error ? (
              <pre className={`${styles.result} ${styles.error}`}>{e.error}</pre>
            ) : (
              <pre className={`${styles.result} ${styles.ok}`}>{e.output || "undefined"}</pre>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function truncate(s: string, max: number): string {
  const oneLine = s.replace(/\s+/g, " ").trim();
  return oneLine.length > max ? oneLine.slice(0, max) + "…" : oneLine;
}
