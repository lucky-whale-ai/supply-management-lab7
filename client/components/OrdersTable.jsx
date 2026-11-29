import { useEffect, useState } from "react";
import { flexRender, functionalUpdate, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { entities, formatDate } from "../entities.js";

const sortableFields = new Set(entities.orders.sortOptions.map(([field]) => field));

function PageCheckbox({ indeterminate, ...props }) {
  return <input type="checkbox" ref={(element) => {
    if (element) element.indeterminate = indeterminate;
  }} {...props} />;
}

const columns = [
  {
    id: "select",
    header: ({ table }) => (
      <PageCheckbox aria-label="Выбрать все заказы на странице"
        checked={table.getIsAllPageRowsSelected()} indeterminate={table.getIsSomePageRowsSelected()}
        disabled={table.options.meta.loading || table.getRowModel().rows.length === 0}
        onChange={table.getToggleAllPageRowsSelectedHandler()} />
    ),
    cell: ({ row, table }) => (
      <input type="checkbox" aria-label={`Выбрать заказ №${row.original.id}`}
        checked={row.getIsSelected()} disabled={table.options.meta.loading}
        onChange={row.getToggleSelectedHandler()} />
    ),
  },
  { accessorKey: "id", header: "№" },
  {
    accessorKey: "customerName",
    header: "Договор / заказчик",
    meta: { sortLabel: "Сортировать по заказчику" },
    cell: ({ row, getValue }) => `${row.original.contractNumber} · ${getValue()}`,
  },
  {
    id: "product",
    header: "Товар",
    cell: ({ row }) => row.original.product?.name || `№${row.original.productId}`,
  },
  { accessorKey: "plannedQuantity", header: "План, шт." },
  { accessorKey: "contractDate", header: "Дата", cell: ({ getValue }) => formatDate(getValue()) },
  { id: "actions", header: "Действия", cell: ({ row, table }) => table.options.meta.renderActions(row.original) },
];

export function OrdersTable({ items, params, onQueryChange, totalPages, loading, renderActions }) {
  const [rowSelection, setRowSelection] = useState({});
  useEffect(() => { setRowSelection({}); }, [params]);

  const sorting = [{ id: sortableFields.has(params.sort) ? params.sort : "id", desc: params.order.toLowerCase() === "desc" }];
  const pagination = {
    pageIndex: Math.max(0, Number(params.page) - 1 || 0),
    pageSize: Number(params.pageSize) || 10,
  };
  const table = useReactTable({
    data: items,
    columns,
    getRowId: (order) => String(order.id),
    getCoreRowModel: getCoreRowModel(),
    manualFiltering: true,
    manualSorting: true,
    manualPagination: true,
    pageCount: totalPages,
    state: { sorting, pagination, rowSelection },
    enableSortingRemoval: false,
    enableMultiSort: false,
    sortDescFirst: false,
    onSortingChange(updater) {
      const [next] = functionalUpdate(updater, sorting);
      onQueryChange({ ...params, page: "1", sort: next.id, order: next.desc ? "desc" : "asc" });
    },
    onPaginationChange(updater) {
      const next = functionalUpdate(updater, pagination);
      onQueryChange({ ...params, page: String(next.pageIndex + 1), pageSize: String(next.pageSize) });
    },
    onRowSelectionChange: setRowSelection,
    meta: { loading, renderActions },
  });

  return (
    <>
      <p className="order-selection-count" role="status">Выбрано на странице: {table.getSelectedRowModel().rows.length}</p>
      <div className="panel table-panel" aria-busy={loading}>
        <div className="table-scroll">
          <table className="orders-table">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => {
                    const sortDirection = header.column.getIsSorted();
                    const title = flexRender(header.column.columnDef.header, header.getContext());
                    const ariaSort = { asc: "ascending", desc: "descending" }[sortDirection];
                    return (
                      <th key={header.id} scope="col" aria-sort={ariaSort}>
                        {header.column.getCanSort() ? (
                          <button className="order-sort-button" type="button" disabled={loading}
                            title={header.column.columnDef.meta?.sortLabel}
                            onClick={header.column.getToggleSortingHandler()}>
                            {title}<span aria-hidden="true">{{ asc: "↑", desc: "↓" }[sortDirection] || "↕"}</span>
                          </button>
                        ) : title}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className={row.getIsSelected() ? "order-selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && items.length === 0 && <p className="empty-message">Заказы не найдены. Измените условия поиска.</p>}
      </div>
      <nav className="pagination" aria-label="Страницы списка">
        <button className="button button-secondary" type="button" disabled={loading || !table.getCanPreviousPage()}
          onClick={() => table.previousPage()}>Назад</button>
        <span>Страница {pagination.pageIndex + 1} из {totalPages}</span>
        <button className="button button-secondary" type="button" disabled={loading || !table.getCanNextPage()}
          onClick={() => table.nextPage()}>Далее</button>
      </nav>
    </>
  );
}
