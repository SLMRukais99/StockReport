import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ConnectPage from "./pages/ConnectPage";
import DashboardPage from "./pages/DashboardPage";
import StockPage from "./pages/StockPage";
import SalesPage from "./pages/SalesPage";
import VoidsPage from "./pages/VoidsPage";

export default function App() {
  // Global report data — shared across all pages
  const [report, setReport] = useState(null);
  const [source, setSource] = useState(null); // { type: "gdrive"|"dropbox"|"local", param }

  const handleReportLoaded = (data, src) => {
    setReport(data);
    setSource(src);
  };

  const handleDisconnect = () => {
    setReport(null);
    setSource(null);
  };

  return (
    <Routes>
      {/* No report loaded → show connect page */}
      {!report && (
        <Route
          path="*"
          element={<ConnectPage onReportLoaded={handleReportLoaded} />}
        />
      )}

      {/* Report loaded → show full app */}
      {report && (
        <Route
          element={
            <Layout
              report={report}
              source={source}
              onDisconnect={handleDisconnect}
            />
          }
        >
          <Route path="/"          element={<DashboardPage report={report} source={source} />} />
          <Route path="/stock"     element={<StockPage report={report} source={source} />} />
          <Route path="/sales"     element={<SalesPage report={report} />} />
          <Route path="/voids"     element={<VoidsPage report={report} />} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Route>
      )}
    </Routes>
  );
}