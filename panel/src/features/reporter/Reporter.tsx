import { useState } from "react";
import { evalJSX } from "../../lib/extendscript";
import { pushReport } from "../../lib/api";
import { ProjectTree } from "./ProjectTree";
import styles from "./Reporter.module.css";

type ReportData = {
  projectId: string;
  projectName: string;
  projectPath: string;
  scannedAt: string;
  sequences: SequenceData[];
  bins: BinNode[];
};

export type SequenceData = {
  id: string;
  name: string;
  durationSeconds: number;
  timecode: string;
  videoTrackCount: number;
  audioTrackCount: number;
  clipCount: number;
  markers: MarkerData[];
};

export type MarkerData = {
  name: string;
  comment: string;
  timeSeconds: number;
  type: string;
};

export type BinNode = {
  name: string;
  nodeId: string;
  type: number;
  children: BinNode[];
  clipCount: number;
  mediaPath?: string;
};

type ScanResult = { ok: boolean; data?: ReportData; error?: string };

export function Reporter() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [scanning, setScanning] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pushStatus, setPushStatus] = useState<"idle" | "ok" | "error">("idle");
  const [lastPushed, setLastPushed] = useState<string | null>(null);

  async function scan() {
    setScanning(true);
    setError(null);
    setPushStatus("idle");
    const result = await evalJSX("reporter.jsx", "scanProject()");
    setScanning(false);
    if (result.error) { setError(result.error); return; }
    try {
      const parsed = JSON.parse(result.output) as ScanResult;
      if (!parsed.ok || !parsed.data) { setError(parsed.error ?? "Scan failed"); return; }
      setReport(parsed.data);
    } catch {
      setError("Failed to parse scan data");
    }
  }

  async function push() {
    if (!report) return;
    setPushing(true);
    try {
      await pushReport(report.projectId, report);
      setPushStatus("ok");
      setLastPushed(new Date().toLocaleTimeString());
    } catch (err) {
      setPushStatus("error");
      setError(String(err));
    } finally {
      setPushing(false);
    }
  }

  return (
    <div className={styles.layout}>
      <div className={styles.toolbar}>
        <div className={styles.projectInfo}>
          {report ? (
            <>
              <span className={styles.projectName}>{report.projectName}</span>
              <span className={styles.scannedAt}>
                scanned {new Date(report.scannedAt).toLocaleTimeString()}
              </span>
            </>
          ) : (
            <span className="text-3">No scan yet</span>
          )}
        </div>
        <div className={styles.actions}>
          <button className="btn" onClick={scan} disabled={scanning}>
            {scanning ? "Scanning…" : "⟳ Scan"}
          </button>
          <button
            className={`btn ${pushStatus === "ok" ? "btn-primary" : ""}`}
            onClick={push}
            disabled={!report || pushing}
            title={lastPushed ? `Last pushed ${lastPushed}` : "Push report to backend"}
          >
            {pushing ? "Pushing…" : pushStatus === "ok" ? "✓ Pushed" : "Push →"}
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.error}>
          {error}
          <button className={styles.dismissErr} onClick={() => setError(null)}>×</button>
        </div>
      )}

      {!report && !scanning && !error && (
        <div className={styles.empty}>
          <p>Click Scan to inspect the active project</p>
        </div>
      )}

      {report && <ProjectTree report={report} />}
    </div>
  );
}
