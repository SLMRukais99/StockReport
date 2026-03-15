import styles from "./VoidsPage.module.css";

const fmt = n => new Intl.NumberFormat().format(Math.round(n));

export default function VoidsPage({ report }) {
  const voids = report.voidRecords;
  const totalValue = voids.reduce((s, v) => s + v.total, 0);
  const confirmed  = voids.filter(v => v.isConfirmed).length;

  return (
    <div className={styles.page}>
      {/* Summary */}
      <div className={styles.pills}>
        <div className={styles.pill}>
          <span className={styles.pillLabel}>Total Voids</span>
          <span className={styles.pillValue}>{voids.length}</span>
        </div>
        <div className={`${styles.pill} ${styles.pillDanger}`}>
          <span className={styles.pillLabel}>Total Void Value</span>
          <span className={styles.pillValue}>LKR {fmt(totalValue)}</span>
        </div>
        <div className={styles.pill}>
          <span className={styles.pillLabel}>Confirmed</span>
          <span className={styles.pillValue}>{confirmed}</span>
        </div>
        <div className={`${styles.pill} ${styles.pillWarn}`}>
          <span className={styles.pillLabel}>Pending</span>
          <span className={styles.pillValue}>{voids.length - confirmed}</span>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <div className={styles.tableHeader}>
          <span className={styles.tableTitle}>Void Records</span>
          <span className={styles.tableCount}>{voids.length} records</span>
        </div>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Product</th>
              <th className={styles.right}>Qty</th>
              <th className={styles.right}>Unit Price</th>
              <th className={styles.right}>Total</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {voids.length === 0 && (
              <tr><td colSpan={8} className={styles.empty}>No void records found</td></tr>
            )}
            {voids.map((v, i) => (
              <tr key={v.id} className="fade-up" style={{ animationDelay: `${i * 0.04}s` }}>
                <td className={styles.mono}>{v.orderNumber}</td>
                <td className={styles.productName}>{v.productName}</td>
                <td className={`${styles.mono} ${styles.right}`}>{v.quantity}</td>
                <td className={`${styles.mono} ${styles.right}`}>{fmt(v.price)}</td>
                <td className={`${styles.mono} ${styles.right} ${styles.danger}`}>LKR {fmt(v.total)}</td>
                <td className={styles.dim}>{v.reason || "—"}</td>
                <td>
                  <span className={`${styles.badge} ${v.isConfirmed ? styles.confirmed : styles.pending}`}>
                    {v.isConfirmed ? "Confirmed" : "Pending"}
                  </span>
                </td>
                <td className={styles.dim}>{v.dateCreated?.split("T")[0] || v.dateCreated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}