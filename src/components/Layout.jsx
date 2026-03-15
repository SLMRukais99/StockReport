import { Outlet, NavLink, useLocation } from "react-router-dom";
import { useState } from "react";
import styles from "./Layout.module.css";
import { downloadPdf } from "../services/api";

const NAV = [
  { to: "/",      label: "Dashboard",  icon: "⬛" },
  { to: "/stock", label: "Stock",      icon: "◈" },
  { to: "/sales", label: "Sales",      icon: "◎" },
  { to: "/voids", label: "Voids",      icon: "◇" },
];

export default function Layout({ report, source, onDisconnect }) {
  const [collapsed, setCollapsed] = useState(false);
  const loc = useLocation();

  const handlePdf = () => {
    if (!source) return;
    downloadPdf(source.type, source.param);
  };

  const alerts = (report?.summary?.outOfStockCount || 0) + (report?.summary?.negativeStockCount || 0);

  return (
    <div className={`${styles.shell} ${collapsed ? styles.collapsed : ""}`}>

      {/* ── Sidebar ── */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>
            <span>P</span>
          </div>
          {!collapsed && (
            <div className={styles.brandText}>
              <div className={styles.brandName}>POS Report</div>
              <div className={styles.brandSub}>{report?.company?.name || "—"}</div>
            </div>
          )}
        </div>

        <nav className={styles.nav}>
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ""}`
              }
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
              {!collapsed && item.to === "/stock" && alerts > 0 && (
                <span className={styles.alertBadge}>{alerts}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          {!collapsed && (
            <div className={styles.sourceInfo}>
              <div className={styles.sourceLabel}>Source</div>
              <div className={styles.sourceValue}>
                {source?.type === "gdrive"  && "Google Drive"}
                {source?.type === "dropbox" && "Dropbox"}
                {source?.type === "local"   && "Local file"}
              </div>
            </div>
          )}
          <button className={styles.collapseBtn} onClick={() => setCollapsed(c => !c)}>
            {collapsed ? "→" : "←"}
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className={styles.main}>

        {/* Top bar */}
        <header className={styles.topbar}>
          <div className={styles.pageTitle}>
            {loc.pathname === "/"       && "Dashboard"}
            {loc.pathname === "/stock"  && "Stock Report"}
            {loc.pathname === "/sales"  && "Sales & Invoices"}
            {loc.pathname === "/voids"  && "Void Records"}
          </div>
          <div className={styles.topbarRight}>
            <div className={styles.genDate}>
              Generated {new Date(report?.generatedAt || Date.now()).toLocaleString()}
            </div>
            <button className={styles.pdfBtn} onClick={handlePdf}>
              ↓ Export PDF
            </button>
            <button className={styles.disconnectBtn} onClick={onDisconnect}>
              ✕ Disconnect
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}