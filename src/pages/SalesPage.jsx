import { useState, useMemo } from "react";
import styles from "./SalesPage.module.css";

const fmt = n => new Intl.NumberFormat().format(Math.round(n));

export default function SalesPage({ report }) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(null);

  const docs = useMemo(() => {
    if (!search.trim()) return report.salesDocuments;
    const q = search.toLowerCase();
    return report.salesDocuments.filter(d =>
      d.number.toLowerCase().includes(q) ||
      d.customerName.toLowerCase().includes(q) ||
      d.docTypeName.toLowerCase().includes(q)
    );
  }, [report.salesDocuments, search]);

  const totals = useMemo(() => ({
    revenue:  report.salesDocuments.reduce((s, d) => s + d.total, 0),
    paid:     report.salesDocuments.filter(d => d.paidStatus === "Paid").length,
    unpaid:   report.salesDocuments.filter(d => d.paidStatus === "Unpaid").length,
  }), [report.salesDocuments]);

  return (
    <div className={styles.page}>
      {/* Summary pills */}
      <div className={styles.pills}>
        <div className={styles.pill}>
          <span className={styles.pillLabel}>Total Invoices</span>
          <span className={styles.pillValue}>{report.salesDocuments.length}</span>
        </div>
        <div className={styles.pill}>
          <span className={styles.pillLabel}>Total Revenue</span>
          <span className={styles.pillValue}>LKR {fmt(totals.revenue)}</span>
        </div>
        <div className={`${styles.pill} ${styles.pillOk}`}>
          <span className={styles.pillLabel}>Paid</span>
          <span className={styles.pillValue}>{totals.paid}</span>
        </div>
        <div className={`${styles.pill} ${styles.pillWarn}`}>
          <span className={styles.pillLabel}>Unpaid</span>
          <span className={styles.pillValue}>{totals.unpaid}</span>
        </div>
      </div>

      {/* Search */}
      <input
        className={styles.search}
        placeholder="Search invoice number, customer, type…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Invoice cards (expandable) */}
      <div className={styles.list}>
        {docs.length === 0 && (
          <div className={styles.empty}>No invoices found</div>
        )}
        {docs.map((d, i) => (
          <div
            key={d.id}
            className={`${styles.invoiceCard} fade-up`}
            style={{ animationDelay: `${i * 0.04}s` }}
          >
            <div
              className={styles.invoiceHeader}
              onClick={() => setExpanded(expanded === d.id ? null : d.id)}
            >
              <div className={styles.invoiceLeft}>
                <span className={styles.invoiceNum}>{d.number}</span>
                <span className={`${styles.typePill} ${d.docTypeName === "Sales" ? styles.typeSales : styles.typePurchase}`}>
                  {d.docTypeName}
                </span>
              </div>
              <div className={styles.invoiceCenter}>
                <span className={styles.customer}>{d.customerName}</span>
                <span className={styles.invoiceDate}>{d.date}</span>
              </div>
              <div className={styles.invoiceRight}>
                <span className={styles.invoiceTotal}>LKR {fmt(d.total)}</span>
                <span className={styles.paymentType}>{d.paymentType}</span>
                <span className={`${styles.statusBadge} ${
                  d.paidStatus === "Paid"    ? styles.paid :
                  d.paidStatus === "Partial" ? styles.partial : styles.unpaid
                }`}>{d.paidStatus}</span>
                <span className={styles.chevron}>{expanded === d.id ? "▲" : "▼"}</span>
              </div>
            </div>

            {/* Expanded lines */}
            {expanded === d.id && (
              <div className={`${styles.invoiceLines} fade-in`}>
                <table className={styles.linesTable}>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th className={styles.right}>Qty</th>
                      <th className={styles.right}>Unit Price</th>
                      <th className={styles.right}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.lines.map(l => (
                      <tr key={l.productId}>
                        <td>{l.productName}</td>
                        <td className={`${styles.mono} ${styles.right}`}>{l.quantity}</td>
                        <td className={`${styles.mono} ${styles.right}`}>{fmt(l.price)}</td>
                        <td className={`${styles.mono} ${styles.right}`}>{fmt(l.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className={styles.totalLabel}>Invoice Total</td>
                      <td className={`${styles.mono} ${styles.right} ${styles.totalValue}`}>LKR {fmt(d.total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}