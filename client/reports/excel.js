import ExcelJS from "exceljs";
import { columnLabels, reportRows, reportSubtitle, reportTitle } from "./rows.js";

const fills = { header: "E5EDF3", group: "F0F5F9", subtotal: "EDF3F8", total: "DFEBF3" };

export async function makeExcel(report) {
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet("Поставки", {
    views: [{ state: "frozen", ySplit: 4, showGridLines: false }],
    pageSetup: { paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "4:4" },
  });
  [39, 18, 15, 19, 20].forEach((width, index) => { sheet.getColumn(index + 1).width = width; });

  sheet.mergeCells("A1:E1");
  sheet.mergeCells("A2:E2");
  sheet.getCell("A1").value = reportTitle;
  sheet.getCell("A1").font = { name: "Calibri", size: 17, bold: true };
  sheet.getRow(1).height = 26;
  sheet.getCell("A2").value = reportSubtitle(report.year);
  sheet.getCell("A2").font = { name: "Calibri", size: 11 };
  sheet.getRow(2).height = 18;
  sheet.getRow(3).height = 7;

  for (const { kind, cells } of [{ kind: "header", cells: columnLabels }, ...reportRows(report)]) {
    const row = sheet.addRow(cells);
    if (kind === "group") sheet.mergeCells(row.number, 1, row.number, 5);
    if (kind === "header") row.height = 29;
    else if (kind === "detail") {
      const lines = cells[0].split("\n").reduce((count, part) => count + Math.max(1, Math.ceil(part.length / 35)), 0);
      row.height = Math.max(19, lines * 15 + 4);
    } else row.height = 19;
    for (let index = 1; index <= 5; index += 1) {
      const cell = row.getCell(index);
      cell.font = { name: "Calibri", size: 11, bold: kind !== "detail", color: { argb: "FF162636" } };
      cell.alignment = {
        vertical: "middle", horizontal: index === 1 || kind === "group" ? "left" : "right",
        wrapText: kind === "header" || kind === "detail" && index === 1,
      };
      if (fills[kind]) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${fills[kind]}` } };
      if (typeof cell.value === "number") cell.numFmt = index === 2 ? "#,##0.00" : "#,##0";
    }
  }
  const buffer = await book.xlsx.writeBuffer();
  return new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
