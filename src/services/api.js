// src/services/api.js
// All calls to the ASP.NET Core Web API backend

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5065/api/stockreport";

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || err.detail || "Request failed");
  }
  return res.json();
}

// Upload a local .db file — returns StockReportResponse JSON
export async function uploadDb(file) {
  const form = new FormData();
  form.append("dbFile", file);
  const res = await fetch(`${BASE_URL}/upload`, { method: "POST", body: form });
  return handleResponse(res);
}

// Fetch report from Google Drive file ID
export async function fetchFromGoogleDrive(fileId) {
  const res = await fetch(`${BASE_URL}/gdrive?fileId=${encodeURIComponent(fileId)}`);
  return handleResponse(res);
}

// Fetch report from Dropbox path (e.g. /Backups/pos.db)
export async function fetchFromDropbox(filePath) {
  const res = await fetch(`${BASE_URL}/dropbox?path=${encodeURIComponent(filePath)}`);
  return handleResponse(res);
}

// Download PDF — opens in new tab
export function downloadPdf(source, param) {
  let url = "";
  if (source === "upload") url = `${BASE_URL}/upload/pdf`;
  if (source === "gdrive")  url = `${BASE_URL}/gdrive/pdf?fileId=${encodeURIComponent(param)}`;
  if (source === "dropbox") url = `${BASE_URL}/dropbox/pdf?path=${encodeURIComponent(param)}`;
  window.open(url, "_blank");
}

// Upload .db and get PDF blob (for inline preview)
export async function uploadDbPdf(file) {
  const form = new FormData();
  form.append("dbFile", file);
  const res = await fetch(`${BASE_URL}/upload/pdf`, { method: "POST", body: form });
  if (!res.ok) throw new Error("PDF generation failed");
  return res.blob();
}

export async function healthCheck() {
  const res = await fetch(`${BASE_URL}/health`);
  return handleResponse(res);
}