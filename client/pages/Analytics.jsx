import { useEffect, useState } from "react";
import {
  BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { api, errorMessage } from "../api.js";
import { Notice } from "../components/Notice.jsx";
import { ReportExport } from "../components/ReportExport.jsx";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Legend, Tooltip);

const months = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const chartTitles = { monthly: "Отгружено по месяцам", products: "План и факт по товарам" };
const defaultOrder = Object.keys(chartTitles);
const storageKey = "progress.lab9.chartOrder";
const formatQuantity = new Intl.NumberFormat("ru-RU");

function readChartOrder() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved) && saved.length === defaultOrder.length && defaultOrder.every((key) => saved.includes(key))) {
      return saved;
    }
  } catch {
    // Настройки браузера могут запрещать доступ к локальному хранилищу.
  }
  return defaultOrder;
}

function chartOptions(axisLabel) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    locale: "ru-RU",
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "top" } },
    scales: {
      x: { title: { display: true, text: axisLabel } },
      y: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: "Количество, шт." } },
    },
  };
}

const monthlyOptions = chartOptions("Месяц отгрузки");
const productOptions = chartOptions("Товар");

function DeliveryChart({ id, report }) {
  if (id === "monthly") {
    const data = {
      labels: months,
      datasets: [{
        label: "Факт, шт.", data: report.monthly, borderColor: "#226b81", backgroundColor: "#226b81",
      }],
    };
    return (
      <Line
        data={data} options={monthlyOptions} role="img" aria-label={chartTitles[id]}
        fallbackContent={months.map((month, index) => `${month} — ${formatQuantity.format(report.monthly[index])} шт.`).join(". ")}
      />
    );
  }

  const data = {
    labels: report.groups.map((product) => product.productName),
    datasets: [
      { label: "План, шт.", data: report.groups.map((product) => product.plan), backgroundColor: "#226b81" },
      { label: "Факт, шт.", data: report.groups.map((product) => product.fact), backgroundColor: "#d59c45" },
    ],
  };
  return <Bar data={data} options={productOptions} role="img" aria-label={chartTitles[id]} />;
}

function ChartCard({ id, report }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  return (
    <article ref={setNodeRef} style={style} className={`panel analytics-chart${isDragging ? " analytics-chart-dragging" : ""}`}>
      <div className="analytics-chart-heading">
        <h2>{chartTitles[id]}</h2>
        <button
          ref={setActivatorNodeRef} type="button" className="button button-secondary analytics-drag"
          {...attributes} {...listeners} aria-label={`Переместить график «${chartTitles[id]}»`}
        >Переместить</button>
      </div>
      <div className="analytics-canvas"><DeliveryChart id={id} report={report} /></div>
    </article>
  );
}

const dragAccessibility = {
  screenReaderInstructions: {
    draggable: "Нажмите пробел, чтобы взять карточку. Перемещайте её стрелками. Нажмите пробел для размещения или Escape для отмены.",
  },
  announcements: {
    onDragStart: ({ active }) => `Выбрана карточка «${chartTitles[active.id]}».`,
    onDragOver: ({ active, over }) => active.id !== over?.id && over ? `Карточка над графиком «${chartTitles[over.id]}».` : undefined,
    onDragEnd: () => "Перемещение завершено.",
    onDragCancel: () => "Перемещение отменено.",
  },
};

function DeliveryCharts({ report }) {
  const [order, setOrder] = useState(readChartOrder);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(order));
    } catch {
      // Перетаскивание остаётся доступно, даже если браузер блокирует сохранение порядка.
    }
  }, [order]);

  function moveChart({ active, over }) {
    if (!over || active.id === over.id) return;
    setOrder((current) => arrayMove(current, current.indexOf(active.id), current.indexOf(over.id)));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={moveChart} accessibility={dragAccessibility}>
      <SortableContext items={order} strategy={rectSortingStrategy}>
        <div className="analytics-charts">
          {order.map((id) => <ChartCard key={id} id={id} report={report} />)}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function Quantity({ value }) {
  return <>{formatQuantity.format(value)} шт.</>;
}

function ReportTotals({ report }) {
  return (
    <>
      <dl className="analytics-metrics">
        {Object.entries({ plan: "План поставок", fact: "Фактически отгружено", variance: "Отклонение" }).map(([key, label]) => (
          <div className="panel" key={key}>
            <dt>{label}</dt>
            <dd><Quantity value={report.totals[key]} /></dd>
          </div>
        ))}
      </dl>
      {report.groups.length > 0 && (
        <div className="panel table-panel analytics-table">
          <div className="table-scroll">
            <table>
              <caption>Итоги по товарам</caption>
              <thead><tr><th scope="col">Товар</th><th scope="col">План</th><th scope="col">Факт</th><th scope="col">Отклонение</th></tr></thead>
              <tbody>
                {report.groups.map((product) => (
                  <tr key={product.productId}>
                    <th scope="row">{product.productName}</th>
                    <td><Quantity value={product.plan} /></td>
                    <td><Quantity value={product.fact} /></td>
                    <td><Quantity value={product.variance} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

export function Analytics() {
  const [selectedYear, setSelectedYear] = useState(null);
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError("");
    api.get("/analytics", { params: { year: selectedYear }, signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setReport(data); })
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [selectedYear, retry]);

  const pending = busy || (!error && selectedYear !== null && selectedYear !== report?.year);
  const ready = report && !pending && !error;

  return (
    <section aria-busy={pending}>
      <div className="page-heading">
        <div>
          <h1>Аналитика поставок</h1>
          <p className="page-description">План по договорам за выбранный год и фактические отгрузки по ним за тот же период.</p>
        </div>
      </div>
      <div className="analytics-toolbar">
        {report && (
          <label htmlFor="analytics-year" className="analytics-period">
            Год
            <select id="analytics-year" value={selectedYear ?? report.year} onChange={(event) => setSelectedYear(Number(event.target.value))}>
              {report.years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
        )}
        {ready && <ReportExport report={report} />}
      </div>
      {pending && <p role="status">Загрузка данных…</p>}
      <Notice error>{error}</Notice>
      {error && <button type="button" className="button" onClick={() => setRetry((value) => value + 1)}>Повторить загрузку</button>}
      {ready && (
        <>
          <DeliveryCharts report={report} />
          {report.groups.length === 0 && <Notice>За выбранный год заказов нет.</Notice>}
          <ReportTotals report={report} />
        </>
      )}
    </section>
  );
}
