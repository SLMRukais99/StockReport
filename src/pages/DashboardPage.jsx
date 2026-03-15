import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import styles from "./DashboardPage.module.css";

const fmt = n => new Intl.NumberFormat().format(Math.round(n));
const fmtLKR = n => `LKR ${fmt(n)}`;

export default function DashboardPage({ report }) {
  const s = report.summary;

  // Chart data
  const stockBarData = useMemo(() =>
    report.stockItems.map(p => ({
      name: p.name.length > 14 ? p.name.slice(0, 13) + "…" : p.name,
      qty: Math.max(0, p.quantity),
      value: Math.abs(p.stockValue),
    })),
  [report]);

  const revenueBarData = useMemo(() =>
    report.stockItems
      .filter(p => p.revenue > 0)
      .map(p => ({
        name: p.name.length > 14 ? p.name.slice(0, 13) + "…" : p.name,
        revenue: p.revenue,
        cost: p.cogs,
        profit: p.grossProfit,
      })),
  [report]);

  const statusPieData = useMemo(() => [
    { name: "In Stock",  value: report.stockItems.filter(p => p.stockStatus === "ok").length,       color: "#1a7a46" },
    { name: "Zero Stock",value: report.stockItems.filter(p => p.stockStatus === "out").length,      color: "#c97a1a" },
    { name: "Negative",  value: report.stockItems.filter(p => p.stockStatus === "negative").length, color: "#c0392b" },
  ].filter(d => d.value > 0),
  [report]);

  const metrics = [
    { label: "Total Products",    value: s.totalProducts,            mono: true,  color: "" },
    { label: "Stock Value",       value: fmtLKR(s.totalStockValue),  mono: false, color: "ok" },
    { label: "Total Revenue",     value: fmtLKR(s.totalRevenue),     mono: false, color: "" },
    { label: "Gross Profit",      value: fmtLKR(s.totalGrossProfit), mono: false, color: s.totalGrossProfit > 0 ? "ok" : "danger" },
    { label: "Margin",            value: `${s.overallMarginPercent}%`, mono: true, color: "" },
    { label: "Stock Alerts",      value: s.outOfStockCount + s.negativeStockCount, mono: true, color: (s.outOfStockCount + s.negativeStockCount) > 0 ? "danger" : "ok" },
    { label: "Total Voids",       value: s.totalVoids,               mono: true,  color: s.totalVoids > 0 ? "warn" : "" },
    { label: "Void Value",        value: fmtLKR(s.totalVoidValue),   mono: false, color: s.totalVoidValue > 0 ? "warn" : "" },
  ];

  return (
    <div className={styles.page}>
      {/* Metrics grid */}
      <div className={styles.metricsGrid}>
        {metrics.map((m, i) => (
          <div key={m.label} className={`${styles.metricCard} fade-up delay-${Math.min(i+1,6)}`}>
            <div className={styles.metricLabel}>{m.label}</div>
            <div className={`${styles.metricValue} ${m.color ? styles[m.color] : ""} ${m.mono ? styles.mono : ""}`}>
              {typeof m.value === "number" ? fmt(m.value) : m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>

        {/* Revenue vs Cost bar */}
        <div className={`${styles.chartCard} fade-up delay-2`}>
          <div className={styles.chartTitle}>Revenue vs Cost by Product</div>
          {revenueBarData.length === 0
            ? <div className={styles.empty}>No sales data</div>
            : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={revenueBarData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0ddd6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: "Lato" }} tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={n => `${Math.round(n/1000)}k`} tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(v, name) => [fmtLKR(v), name.charAt(0).toUpperCase() + name.slice(1)]}
                    contentStyle={{ border: "1px solid #e0ddd6", borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="revenue" fill="#2d5a3d" radius={[4,4,0,0]} name="revenue" />
                  <Bar dataKey="cost"    fill="#8ab89a" radius={[4,4,0,0]} name="cost" />
                  <Bar dataKey="profit"  fill="#1a3a2a" radius={[4,4,0,0]} name="profit" />
                </BarChart>
              </ResponsiveContainer>
            )
          }
          <div className={styles.chartLegend}>
            <span style={{color:"#2d5a3d"}}>■ Revenue</span>
            <span style={{color:"#8ab89a"}}>■ Cost</span>
            <span style={{color:"#1a3a2a"}}>■ Profit</span>
          </div>
        </div>

        {/* Stock status pie */}
        <div className={`${styles.chartCard} ${styles.chartCardSm} fade-up delay-3`}>
          <div className={styles.chartTitle}>Stock Status</div>
          {statusPieData.length === 0
            ? <div className={styles.empty}>No stock data</div>
            : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusPieData.map(entry => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e0ddd6" }} />
                  <Legend
                    formatter={(value) => <span style={{ fontSize: 11, fontFamily: "Lato" }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )
          }
        </div>
      </div>

      {/* Stock quantity bar */}
      <div className={`${styles.chartCard} fade-up delay-4`}>
        <div className={styles.chartTitle}>Quantity on Hand per Product</div>
        {stockBarData.length === 0
          ? <div className={styles.empty}>No stock data</div>
          : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stockBarData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0ddd6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(v, name) => [fmt(v), name === "qty" ? "Quantity" : "Stock Value"]}
                  contentStyle={{ border: "1px solid #e0ddd6", borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="qty" fill="#4a7c5f" radius={[4,4,0,0]} name="qty" />
              </BarChart>
            </ResponsiveContainer>
          )
        }
      </div>

      {/* Recent transactions */}
      <div className={`${styles.tableCard} fade-up delay-5`}>
        <div className={styles.tableCardTitle}>Recent Invoices</div>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Type</th>
              <th className={styles.right}>Total</th>
              <th>Payment</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {report.salesDocuments.slice(0, 8).map(d => (
              <tr key={d.id}>
                <td className={styles.mono}>{d.number}</td>
                <td>{d.date}</td>
                <td>{d.customerName}</td>
                <td><span className={styles.typeBadge}>{d.docTypeName}</span></td>
                <td className={`${styles.mono} ${styles.right}`}>{fmtLKR(d.total)}</td>
                <td className={styles.dim}>{d.paymentType}</td>
                <td>
                  <span className={`${styles.badge} ${
                    d.paidStatus === "Paid"    ? styles.paid :
                    d.paidStatus === "Partial" ? styles.partial :
                    styles.unpaid
                  }`}>{d.paidStatus}</span>
                </td>
              </tr>
            ))}
            {report.salesDocuments.length === 0 && (
              <tr><td colSpan={7} className={styles.empty}>No documents found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}