import { useState, useRef, useCallback } from "react";
import { uploadDb, fetchFromGoogleDrive, fetchFromDropbox } from "../services/api";
import styles from "./ConnectPage.module.css";

export default function ConnectPage({ onReportLoaded }) {
  const [mode, setMode] = useState(null);       // "local" | "gdrive" | "dropbox"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [gdriveId, setGdriveId] = useState("");
  const [dropboxPath, setDropboxPath] = useState("/pos.db");
  const fileRef = useRef();

  const run = useCallback(async (fn, source) => {
    setLoading(true);
    setError("");
    try {
      const data = await fn();
      onReportLoaded(data, source);
    } catch (e) {
      setError(e.message || "Connection failed. Is the API running?");
    } finally {
      setLoading(false);
    }
  }, [onReportLoaded]);

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.match(/\.(db|sqlite)$/i)) {
      setError("Only .db or .sqlite files are accepted.");
      return;
    }
    run(() => uploadDb(file), { type: "local", param: file.name, file });
  }, [run]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleGDrive = () => {
    const id = gdriveId.trim();
    if (!id) { setError("Enter a Google Drive File ID."); return; }
    run(() => fetchFromGoogleDrive(id), { type: "gdrive", param: id });
  };

  const handleDropbox = () => {
    const path = dropboxPath.trim();
    if (!path) { setError("Enter a Dropbox file path."); return; }
    run(() => fetchFromDropbox(path), { type: "dropbox", param: path });
  };

  return (
    <div className={styles.page}>
      {/* Left panel — branding */}
      <div className={styles.left}>
        <div className={styles.leftInner}>
          <div className={styles.logo}>
            <span>POS</span>
          </div>
          <h1 className={styles.headline}>Stock Report<br/>Dashboard</h1>
          <p className={styles.tagline}>
            Connect your SQLite database from Google Drive,
            Dropbox, or a local file to generate instant stock
            and sales reports.
          </p>
          <div className={styles.featureList}>
            {["Live stock levels & alerts","Sales revenue & margin analysis","Void records tracking","PDF export with one click"].map(f => (
              <div key={f} className={styles.feature}>
                <span className={styles.featureDot} />
                {f}
              </div>
            ))}
          </div>
          <div className={styles.poweredBy}>
            Powered by ASP.NET Core 8 · SQLite · React
          </div>
        </div>
      </div>

      {/* Right panel — connect form */}
      <div className={styles.right}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Connect a Database</h2>
          <p className={styles.cardSub}>Choose your data source to get started</p>

          {/* Source tabs */}
          <div className={styles.sourceTabs}>
            {[
              { id: "local",   icon: "↑", label: "Upload File" },
              { id: "gdrive",  icon: "G", label: "Google Drive" },
              { id: "dropbox", icon: "D", label: "Dropbox" },
            ].map(s => (
              <button
                key={s.id}
                className={`${styles.sourceTab} ${mode === s.id ? styles.sourceTabActive : ""}`}
                onClick={() => { setMode(s.id); setError(""); }}
              >
                <span className={`${styles.sourceIcon} ${styles[`icon_${s.id}`]}`}>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          {/* ── Local upload ── */}
          {mode === "local" && (
            <div className={`${styles.panel} fade-up`}>
              <div
                className={`${styles.dropzone} ${dragging ? styles.dragging : ""}`}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onClick={() => fileRef.current.click()}
              >
                <div className={styles.dzIcon}>↑</div>
                <div className={styles.dzText}>Drop your <strong>.db</strong> or <strong>.sqlite</strong> file here</div>
                <div className={styles.dzSub}>or click to browse</div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".db,.sqlite"
                  style={{ display: "none" }}
                  onChange={e => handleFile(e.target.files[0])}
                />
              </div>
            </div>
          )}

          {/* ── Google Drive ── */}
          {mode === "gdrive" && (
            <div className={`${styles.panel} fade-up`}>
              <div className={styles.instructions}>
                <div className={styles.instrStep}>
                  <span className={styles.instrNum}>1</span>
                  Upload <code>pos.db</code> to Google Drive
                </div>
                <div className={styles.instrStep}>
                  <span className={styles.instrNum}>2</span>
                  Share with your service account email
                </div>
                <div className={styles.instrStep}>
                  <span className={styles.instrNum}>3</span>
                  Copy the File ID from the URL
                </div>
              </div>
              <label className={styles.label}>Google Drive File ID</label>
              <input
                className={styles.input}
                placeholder="e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs..."
                value={gdriveId}
                onChange={e => setGdriveId(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleGDrive()}
              />
              <button className={styles.connectBtn} onClick={handleGDrive} disabled={loading}>
                {loading ? "Connecting…" : "Connect Google Drive"}
              </button>
            </div>
          )}

          {/* ── Dropbox ── */}
          {mode === "dropbox" && (
            <div className={`${styles.panel} fade-up`}>
              <div className={styles.instructions}>
                <div className={styles.instrStep}>
                  <span className={styles.instrNum}>1</span>
                  Upload <code>pos.db</code> to your Dropbox
                </div>
                <div className={styles.instrStep}>
                  <span className={styles.instrNum}>2</span>
                  Set <code>DROPBOX_ACCESS_TOKEN</code> in your backend
                </div>
                <div className={styles.instrStep}>
                  <span className={styles.instrNum}>3</span>
                  Enter the file path below
                </div>
              </div>
              <label className={styles.label}>Dropbox File Path</label>
              <input
                className={styles.input}
                placeholder="/pos.db or /Backups/pos.db"
                value={dropboxPath}
                onChange={e => setDropboxPath(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleDropbox()}
              />
              <button className={styles.connectBtn} onClick={handleDropbox} disabled={loading}>
                {loading ? "Connecting…" : "Connect Dropbox"}
              </button>
            </div>
          )}

          {/* Default prompt */}
          {!mode && (
            <div className={styles.promptBox}>
              Select a data source above to connect your POS database
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className={styles.loadingBar}>
              <div className={styles.loadingTrack}>
                <div className={styles.loadingFill} />
              </div>
              <span>Reading database…</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className={styles.errorBox}>
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* API note */}
          <div className={styles.apiNote}>
            Backend API must be running at <code>http://localhost:5000</code>
          </div>
        </div>
      </div>
    </div>
  );
}