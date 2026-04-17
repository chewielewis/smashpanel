import { useState } from "react";
import type { Snippet } from "./types";
import styles from "./SnippetSidebar.module.css";

type Props = {
  builtins: Snippet[];
  userSnippets: Snippet[];
  activeId: string | null;
  onSelect: (s: Snippet) => void;
  onDelete: (id: string) => void;
  onSave: (name: string, category: string, body: string) => void;
};

export function SnippetSidebar({
  builtins,
  userSnippets,
  activeId,
  onSelect,
  onDelete,
  onSave,
}: Props) {
  const [filter, setFilter] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["Basic Operations"]));
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveCategory, setSaveCategory] = useState("My Scripts");

  const allSnippets = [...builtins, ...userSnippets];
  const filtered = filter
    ? allSnippets.filter(
        (s) =>
          s.name.toLowerCase().includes(filter.toLowerCase()) ||
          s.category.toLowerCase().includes(filter.toLowerCase()),
      )
    : allSnippets;

  // Group by category
  const groups = filtered.reduce<Record<string, Snippet[]>>((acc, s) => {
    (acc[s.category] ??= []).push(s);
    return acc;
  }, {});

  function toggleGroup(cat: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  return (
    <div className={styles.sidebar}>
      <div className={styles.searchRow}>
        <input
          type="text"
          placeholder="Filter snippets…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={styles.search}
        />
      </div>

      <div className={styles.list}>
        {Object.entries(groups).map(([cat, snippets]) => (
          <div key={cat} className={styles.group}>
            <button
              className={styles.groupHeader}
              onClick={() => toggleGroup(cat)}
            >
              <span className={styles.chevron}>{expanded.has(cat) ? "▾" : "▸"}</span>
              <span className={styles.groupName}>{cat}</span>
              <span className={styles.count}>{snippets.length}</span>
            </button>

            {expanded.has(cat) && (
              <ul className={styles.groupItems}>
                {snippets.map((s) => (
                  <li
                    key={s.id}
                    className={`${styles.item} ${s.id === activeId ? styles.itemActive : ""}`}
                    onClick={() => onSelect(s)}
                  >
                    <span className={styles.itemName}>{s.name}</span>
                    {!s.isBuiltin && (
                      <button
                        className={styles.deleteBtn}
                        onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
                        title="Delete"
                      >
                        ×
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <p className={styles.empty}>No snippets match</p>
        )}
      </div>

      {saveOpen ? (
        <div className={styles.saveForm}>
          <input
            type="text"
            placeholder="Snippet name"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Category"
            value={saveCategory}
            onChange={(e) => setSaveCategory(e.target.value)}
          />
          <div className={styles.saveActions}>
            <button
              className="btn btn-primary"
              disabled={!saveName.trim()}
              onClick={() => {
                onSave(saveName.trim(), saveCategory.trim() || "My Scripts", "");
                setSaveOpen(false);
                setSaveName("");
              }}
            >
              Save
            </button>
            <button className="btn" onClick={() => setSaveOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          className={`btn ${styles.addBtn}`}
          onClick={() => setSaveOpen(true)}
        >
          + Save Current Script
        </button>
      )}
    </div>
  );
}
