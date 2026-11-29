import {
  AlignmentType, Document, Packer, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType,
} from "docx";
import { columnLabels, reportRows, reportSubtitle, reportTitle } from "./rows.js";

const widths = [3450, 1500, 1430, 1650, 1620];
const tableWidth = widths.reduce((total, width) => total + width, 0);
const fills = { header: "E5EDF3", group: "F0F5F9", subtotal: "EDF3F8", total: "DFEBF3" };
const integer = new Intl.NumberFormat("ru-RU");
const price = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function tableRow({ kind, cells }) {
  return new TableRow({
    tableHeader: kind === "header",
    cantSplit: true,
    children: cells.map((value, index) => {
      const text = typeof value === "number" ? (index === 1 ? price : integer).format(value) : value ?? "";
      return new TableCell({
        width: { size: kind === "group" ? tableWidth : widths[index], type: WidthType.DXA },
        ...(kind === "group" ? { columnSpan: 5 } : {}),
        ...(fills[kind] ? { shading: { type: ShadingType.CLEAR, fill: fills[kind] } } : {}),
        children: [new Paragraph({
          alignment: index === 0 ? AlignmentType.LEFT : AlignmentType.RIGHT,
          spacing: { before: 35, after: 35 },
          keepNext: kind === "group" || kind === "header",
          children: [new TextRun({ text, size: 20, bold: kind !== "detail" })],
        })],
      });
    }),
  });
}

export function makeWord(report) {
  const document = new Document({
    title: reportTitle,
    styles: {
      default: { document: { run: { font: "Calibri", color: "000000" } } },
      paragraphStyles: [{
        id: "Title", name: "Title", basedOn: "Normal", next: "Normal",
        run: { size: 32, bold: true, color: "000000" },
        paragraph: { spacing: { after: 120 }, keepNext: true },
      }],
    },
    sections: [{
      properties: {
        page: { size: { width: 11906, height: 16838 }, margin: { top: 940, right: 1080, bottom: 940, left: 1080 } },
      },
      children: [
        new Paragraph({ text: reportTitle, style: "Title" }),
        new Paragraph({ text: reportSubtitle(report.year), spacing: { after: 240 }, keepNext: true }),
        new Table({
          width: { size: tableWidth, type: WidthType.DXA },
          columnWidths: widths,
          margins: { top: 22, bottom: 22, left: 105, right: 105 },
          rows: [{ kind: "header", cells: columnLabels }, ...reportRows(report)].map(tableRow),
        }),
      ],
    }],
  });
  return Packer.toBlob(document);
}
