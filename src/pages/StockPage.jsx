import { useState, useMemo } from "react";
import styles from "./StockPage.module.css";
import { downloadPdf } from "../services/api";

const fmt = n => new Intl.NumberFormat().format(Math.round(n));
const fmtLKR = n => `LKR ${fmt(n)}`;

export default function StockPage({ report, source }) {
  const [search, setSearch]   = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [filter, setFilter]   = useState("all"); // all | ok | out | negative

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const sorted = useMemo(() => {
    let items = [...report.stockItems];

    // Filter by status
    if (filter !== "all") items = items.filter(i => i.stockStatus === filter);

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        String(i.plu).includes(q)
      );
    }

    // Sort
    items.sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ?  1 : -1;
      return 0;
    });

    return items;
  }, [report.stockItems, search, sortKey, sortDir, filter]);

  const exportCsv = () => {
    const headers = ["Code","PLU","Name","Unit","Group","Warehouse","Price","Cost","Markup%","Qty","StockValue","TotalSold","Revenue","COGS","Profit","Margin%","Status"];
    const rows = sorted.map(r => [
      r.code, r.plu, `"${r.name}"`, r.unit||"", r.groupName||"", r.warehouseName,
      r.price, r.cost, r.markup, r.quantity, r.stockValue,
      r.totalSold, r.revenue, r.cogs, r.grossProfit, r.marginPercent, r.stockStatus
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `stock_report_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  const SortTh = ({ label, k, cls }) => (
    <th className={`${cls || ""} ${styles.sortable}`} onClick={() => handleSort(k)}>
      {label}
      <span className={styles.sortIcon}>
        {sortKey === k ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕"}
      </span>
    </th>
  );

  return (
    <div className={styles.page}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          placeholder="Search by name, code, PLU…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className={styles.filterTabs}>
          {[["all","All"],["ok","In Stock"],["out","Zero"],["negative","Negative"]].map(([id,lbl]) => (
            <button
              key={id}
              className={`${styles.filterTab} ${filter === id ? styles.filterActive : ""}`}
              onClick={() => setFilter(id)}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className={styles.spacer} />
        <button className={styles.csvBtn} onClick={exportCsv}>↓ CSV</button>
        <button className={styles.pdfBtn} onClick={() => downloadPdf(source.type, source.param)}>↓ PDF</button>
      </div>

      {/* Count */}
      <div className={styles.count}>
        Showing {sorted.length} of {report.stockItems.length} products
      </div>

      {/* Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <SortTh label="Code"      k="code" />
              <SortTh label="Product"   k="name" />
              <th>Unit</th>
              <SortTh label="Cost"      k="cost"         cls={styles.right} />
              <SortTh label="Price"     k="price"        cls={styles.right} />
              <SortTh label="Markup %"  k="markup"       cls={styles.right} />
              <SortTh label="Qty"       k="quantity"     cls={styles.right} />
              <SortTh label="Stock Val" k="stockValue"   cls={styles.right} />
              <SortTh label="Sold"      k="totalSold"    cls={styles.right} />
              <SortTh label="Revenue"   k="revenue"      cls={styles.right} />
              <SortTh label="Profit"    k="grossProfit"  cls={styles.right} />
              <SortTh label="Margin %"  k="marginPercent" cls={styles.right} />
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={13} className={styles.empty}>No products match your filter</td></tr>
            )}
            {sorted.map((r, i) => (
              <tr key={r.productId} className={`fade-up`} style={{ animationDelay: `${i * 0.03}s` }}>
                <td className={styles.mono}>{r.code}</td>
                <td>
                  <div className={styles.productName}>{r.name}</div>
                  {r.groupName && <div className={styles.groupTag}>{r.groupName}</div>}
                </td>
                <td className={styles.dim}>{r.unit || "—"}</td>
                <td className={`${styles.mono} ${styles.right}`}>{fmt(r.cost)}</td>
                <td className={`${styles.mono} ${styles.right}`}>{fmt(r.price)}</td>
                <td className={`${styles.mono} ${styles.right}`}>{r.markup}%</td>
                <td className={`${styles.mono} ${styles.right} ${
                  r.stockStatus === "negative" ? styles.qtyNeg :
                  r.stockStatus === "out"      ? styles.qtyOut : styles.qtyOk
                }`}>
                  {r.quantity}
                </td>
                <td className={`${styles.mono} ${styles.right}`}>{fmt(Math.abs(r.stockValue))}</td>
                <td className={`${styles.mono} ${styles.right}`}>{fmt(r.totalSold)}</td>
                <td className={`${styles.mono} ${styles.right}`}>{fmt(r.revenue)}</td>
                <td className={`${styles.mono} ${styles.right} ${r.grossProfit > 0 ? styles.profitPos : ""}`}>
                  {fmt(r.grossProfit)}
                </td>
                <td className={`${styles.mono} ${styles.right}`}>{r.marginPercent}%</td>
                <td>
                  <span className={`${styles.statusBadge} ${
                    r.stockStatus === "negative" ? styles.neg :
                    r.stockStatus === "out"      ? styles.out : styles.ok
                  }`}>
                    {r.stockStatus === "negative" ? "⚠ Negative" :
                     r.stockStatus === "out"      ? "● Zero" : "✓ In Stock"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}