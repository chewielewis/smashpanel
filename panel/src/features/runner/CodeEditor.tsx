import { useEffect, useRef } from "react";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { searchKeymap } from "@codemirror/search";
import styles from "./CodeEditor.module.css";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
};

export function CodeEditor({ value, onChange, onRun }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    if (!ref.current) return;

    const runKeymap = keymap.of([
      {
        key: "Ctrl-Enter",
        run: () => { onRunRef.current(); return true; },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        oneDark,
        lineNumbers(),
        highlightActiveLine(),
        history(),
        javascript(),
        runKeymap,
        keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          "&": {
            fontSize: "12px",
            height: "100%",
            fontFamily: "var(--font-mono)",
            background: "var(--bg-base) !important",
          },
          ".cm-scroller": { overflow: "auto", height: "100%" },
          ".cm-content": { caretColor: "var(--accent)" },
          ".cm-gutters": {
            background: "var(--bg-panel)",
            borderRight: "1px solid var(--border)",
            color: "var(--text-3)",
          },
          ".cm-activeLine": { background: "rgba(255,255,255,0.03)" },
          ".cm-activeLineGutter": { background: "rgba(255,255,255,0.04)" },
          ".cm-cursor": { borderLeftColor: "var(--accent)" },
          ".cm-selectionBackground": { background: "rgba(77,159,255,0.2) !important" },
        }),
      ],
    });

    const view = new EditorView({ state, parent: ref.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (e.g. snippet selection) without recreating editor
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return <div ref={ref} className={styles.editor} />;
}
