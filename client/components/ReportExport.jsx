import { useState } from "react";
import { Notice } from "./Notice.jsx";

export function ReportExport({ report }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function download(format) {
    setBusy(true);
    setError("");
    try {
      const blob = format === "xlsx"
        ? await (await import("../reports/excel.js")).makeExcel(report)
        : await (await import("../reports/word.js")).makeWord(report);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Поставки-${report.year}.${format}`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Не удалось сформировать файл. Попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="filter-actions">
        <button type="button" className="button button-secondary" disabled={busy} onClick={() => download("xlsx")}>Скачать Excel</button>
        <button type="button" className="button button-secondary" disabled={busy} onClick={() => download("docx")}>Скачать Word</button>
      </div>
      <Notice error>{error}</Notice>
    </div>
  );
}
