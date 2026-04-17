import { useState, useEffect } from "react";
import { loadSettings, saveSettings, getSecure, removeSecure, TOKEN_KEY } from "../../lib/storage";
import { pairWithCode, checkHealth } from "../../lib/api";
import styles from "./Settings.module.css";

type Props = { onClose: () => void };

export function Settings({ onClose }: Props) {
  const [backendUrl, setBackendUrl] = useState("http://localhost:8000");
  const [pairingCode, setPairingCode] = useState("");
  const [pairing, setPairing] = useState(false);
  const [paired, setPaired] = useState(false);
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const settings = await loadSettings();
      setBackendUrl(settings.backendUrl);
      const token = await getSecure(TOKEN_KEY);
      setPaired(!!token);
    }
    load().catch(console.error);
  }, []);

  async function handleCheckHealth() {
    setCheckingHealth(true);
    setHealthy(null);
    const ok = await checkHealth();
    setHealthy(ok);
    setCheckingHealth(false);
  }

  async function handlePair() {
    if (!pairingCode.trim()) return;
    setPairing(true);
    setError(null);
    try {
      await pairWithCode(backendUrl.trim(), pairingCode.trim());
      setPaired(true);
      setStatus("Paired successfully");
      setPairingCode("");
      const settings = await loadSettings();
      await saveSettings({ ...settings, backendUrl: backendUrl.trim() });
    } catch (err) {
      setError(String(err));
    } finally {
      setPairing(false);
    }
  }

  async function handleUnpair() {
    await removeSecure(TOKEN_KEY);
    setPaired(false);
    setStatus("Unpaired — enter a new pairing code to reconnect");
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.title}>Settings</span>
        <button className={styles.closeBtn} onClick={onClose}>← Back</button>
      </header>

      <div className={styles.body}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Backend Connection</h2>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Backend URL</span>
            <div className={styles.urlRow}>
              <input
                type="url"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="https://smashpanel.yourdomain.com"
              />
              <button
                className="btn"
                onClick={handleCheckHealth}
                disabled={checkingHealth}
              >
                {checkingHealth ? "…" : "Test"}
              </button>
            </div>
            {healthy === true && <span className={styles.ok}>✓ Connected</span>}
            {healthy === false && <span className={styles.err}>✗ Cannot reach backend</span>}
          </label>

          <label className={styles.field}>
            <span className={styles.fieldLabel}>Status</span>
            <span className={paired ? styles.ok : styles.err}>
              {paired ? "✓ Paired" : "Not paired"}
            </span>
          </label>

          {!paired ? (
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Pairing Code</span>
              <div className={styles.urlRow}>
                <input
                  type="text"
                  value={pairingCode}
                  onChange={(e) => setPairingCode(e.target.value)}
                  placeholder="6-digit code from home machine"
                  onKeyDown={(e) => e.key === "Enter" && handlePair()}
                  maxLength={8}
                />
                <button
                  className="btn btn-primary"
                  onClick={handlePair}
                  disabled={pairing || !pairingCode.trim()}
                >
                  {pairing ? "Pairing…" : "Pair"}
                </button>
              </div>
              <span className={styles.hint}>
                Run <code>python backend/pair.py</code> on your home machine to generate a code
              </span>
            </label>
          ) : (
            <button className="btn btn-danger" onClick={handleUnpair}>
              Unpair this panel
            </button>
          )}
        </section>

        {error && <div className={styles.errorBox}>{error}</div>}
        {status && <div className={styles.statusBox}>{status}</div>}

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>About</h2>
          <p className={styles.about}>
            SmashPanel v1.0.0 — Premiere Pro UXP Extension<br />
            ExtendScript bridge + remote backend sync
          </p>
        </section>
      </div>
    </div>
  );
}
