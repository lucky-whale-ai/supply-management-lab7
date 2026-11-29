export const reportTitle = "Ведомость поставок товаров заказчикам";
export const reportSubtitle = (year) => `Завод «Прогресс» · ${year} год`;
export const columnLabels = ["Заказчик", "Цена, тыс. руб.", "План, шт.", "Отгружено, шт.", "Отклонение, шт."];

export function reportRows(report) {
  const rows = [];
  for (const group of report.groups) {
    rows.push({ kind: "group", cells: [group.productName] });
    for (const row of group.rows) {
      rows.push({ kind: "detail", cells: [row.customerName, group.price, row.plan, row.fact, row.variance] });
    }
    rows.push({ kind: "subtotal", cells: ["Итого по товару", null, group.plan, group.fact, group.variance] });
  }
  if (!report.groups.length) rows.push({ kind: "group", cells: ["За выбранный год заказов нет"] });
  const { plan, fact, variance } = report.totals;
  rows.push({ kind: "total", cells: ["Итого", null, plan, fact, variance] });
  return rows;
}
