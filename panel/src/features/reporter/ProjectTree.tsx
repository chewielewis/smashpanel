import { useState } from "react";
import type { SequenceData, BinNode } from "./Reporter";
import styles from "./ProjectTree.module.css";

type Props = {
  report: {
    sequences: SequenceData[];
    bins: BinNode[];
  };
};

export function ProjectTree({ report }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(["seq-root", "bin-root"]),
  );

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  return (
    <div className={styles.tree}>
      {/* Sequences */}
      <TreeGroup
        id="seq-root"
        label="Sequences"
        count={report.sequences.length}
        expanded={expanded.has("seq-root")}
        onToggle={() => toggle("seq-root")}
      >
        {report.sequences.map((seq) => (
          <SeqNode key={seq.id} seq={seq} expanded={expanded} onToggle={toggle} />
        ))}
      </TreeGroup>

      {/* Bins */}
      <TreeGroup
        id="bin-root"
        label="Project Bins"
        count={report.bins.length}
        expanded={expanded.has("bin-root")}
        onToggle={() => toggle("bin-root")}
      >
        {report.bins.map((bin) => (
          <BinTreeNode key={bin.nodeId} node={bin} depth={0} expanded={expanded} onToggle={toggle} />
        ))}
      </TreeGroup>
    </div>
  );
}

function TreeGroup({
  id: _id,
  label,
  count,
  expanded,
  onToggle,
  children,
}: {
  id: string;
  label: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.group}>
      <button className={styles.groupRow} onClick={onToggle}>
        <span className={styles.chevron}>{expanded ? "▾" : "▸"}</span>
        <span className={styles.groupIcon}>📁</span>
        <span className={styles.groupLabel}>{label}</span>
        <span className={styles.badge}>{count}</span>
      </button>
      {expanded && <div className={styles.children}>{children}</div>}
    </div>
  );
}

function SeqNode({
  seq,
  expanded,
  onToggle,
}: {
  seq: SequenceData;
  expanded: Set<string>;
  onToggle: (k: string) => void;
}) {
  const key = `seq-${seq.id}`;
  const isOpen = expanded.has(key);
  return (
    <div className={styles.seqNode}>
      <button className={styles.seqRow} onClick={() => onToggle(key)}>
        <span className={styles.chevron}>{isOpen ? "▾" : "▸"}</span>
        <span className={styles.seqName}>{seq.name}</span>
        <span className={`mono ${styles.timecode}`}>{seq.timecode}</span>
        <span className={styles.clipCount}>{seq.clipCount} clips</span>
      </button>
      {isOpen && (
        <div className={styles.seqDetails}>
          <div className={styles.detailRow}>
            <span>Video tracks</span><span>{seq.videoTrackCount}</span>
          </div>
          <div className={styles.detailRow}>
            <span>Audio tracks</span><span>{seq.audioTrackCount}</span>
          </div>
          <div className={styles.detailRow}>
            <span>Duration</span><span className="mono">{seq.timecode}</span>
          </div>
          {seq.markers.length > 0 && (
            <div className={styles.detailRow}>
              <span>Markers</span><span>{seq.markers.length}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BinTreeNode({
  node,
  depth,
  expanded,
  onToggle,
}: {
  node: BinNode;
  depth: number;
  expanded: Set<string>;
  onToggle: (k: string) => void;
}) {
  const key = `bin-${node.nodeId}`;
  const isBin = node.type === 2;
  const isOpen = expanded.has(key);

  return (
    <div>
      <button
        className={styles.binRow}
        style={{ paddingLeft: `${8 + depth * 12}px` }}
        onClick={() => isBin && onToggle(key)}
      >
        {isBin ? (
          <span className={styles.chevron}>{isOpen ? "▾" : "▸"}</span>
        ) : (
          <span className={styles.chevron} />
        )}
        <span className={styles.binIcon}>{isBin ? "📁" : "🎬"}</span>
        <span className={styles.binName}>{node.name}</span>
        {isBin && <span className={styles.badge}>{node.clipCount}</span>}
      </button>
      {isBin && isOpen && node.children.map((child) => (
        <BinTreeNode
          key={child.nodeId}
          node={child}
          depth={depth + 1}
          expanded={expanded}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}
