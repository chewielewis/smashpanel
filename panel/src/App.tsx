import { useState } from "react";
import { Runner } from "./features/runner/Runner";
import { Audio } from "./features/audio/Audio";
import { Reporter } from "./features/reporter/Reporter";
import { Settings } from "./features/settings/Settings";
import styles from "./App.module.css";

type Tab = "runner" | "audio" | "reporter";

export function App() {
  const [tab, setTab] = useState<Tab>("runner");
  const [showSettings, setShowSettings] = useState(false);

  if (showSettings) {
    return <Settings onClose={() => setShowSettings(false)} />;
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <nav className={styles.tabs}>
          {(["runner", "audio", "reporter"] as Tab[]).map((t) => (
            <button
              key={t}
              className={`${styles.tab} ${tab === t ? styles.tabActive : ""}`}
              onClick={() => setTab(t)}
            >
              {t === "runner" ? "Runner" : t === "audio" ? "Audio" : "Reporter"}
            </button>
          ))}
        </nav>
        <button
          className={styles.settingsBtn}
          onClick={() => setShowSettings(true)}
          title="Settings"
          aria-label="Settings"
        >
          ⚙
        </button>
      </header>

      <main className={styles.content}>
        {tab === "runner"   && <Runner />}
        {tab === "audio"    && <Audio />}
        {tab === "reporter" && <Reporter />}
      </main>
    </div>
  );
}
