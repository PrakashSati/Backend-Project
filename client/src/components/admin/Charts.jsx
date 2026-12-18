import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { useTheme } from '@/lib/theme.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDay = (isoStr) => {
  const [, m, d] = String(isoStr).split('-').map(Number);
  return `${d} ${MON[(m || 1) - 1]}`;
};

// Resolve an HSL design-token CSS var (e.g. "--primary" → "214 90% 50%") into a
// usable colour string, so the canvas chart tracks the live light/dark theme.
function cssHsl(varName, alpha) {
  if (typeof window === 'undefined') return '#3b82f6';
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!raw) return '#3b82f6';
  return alpha != null ? `hsl(${raw} / ${alpha})` : `hsl(${raw})`;
}

const inrShort = (v) => (v >= 1000 ? `₹${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k` : `₹${v}`);

// Chart.js line/area trend chart. `data` is [{ date: 'YYYY-MM-DD', [yKey]: n }].
export function TrendChart({ data = [], yKey = 'count', colorVar = '--primary', height = 170, money = false }) {
  const { isDark } = useTheme();

  const { chartData, options } = useMemo(() => {
    const labels = data.map((d) => fmtDay(d.date));
    const values = data.map((d) => Number(d[yKey]) || 0);
    const line = cssHsl(colorVar);
    const grid = cssHsl('--border', isDark ? 0.45 : 0.8);
    const tick = cssHsl('--muted-foreground');

    const chartData = {
      labels,
      datasets: [
        {
          data: values,
          borderColor: line,
          borderWidth: 2.5,
          tension: 0.38,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: line,
          pointHoverBorderColor: cssHsl('--card'),
          pointHoverBorderWidth: 3,
          fill: true,
          backgroundColor: (ctx) => {
            const { chart } = ctx;
            const { ctx: c, chartArea } = chart;
            if (!chartArea) return 'transparent';
            const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            g.addColorStop(0, cssHsl(colorVar, 0.32));
            g.addColorStop(1, cssHsl(colorVar, 0));
            return g;
          },
        },
      ],
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cssHsl('--card'),
          titleColor: cssHsl('--muted-foreground'),
          bodyColor: cssHsl('--foreground'),
          bodyFont: { weight: '600', size: 13 },
          borderColor: cssHsl('--border'),
          borderWidth: 1,
          padding: 10,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            title: (items) => (data[items[0].dataIndex] ? fmtDay(data[items[0].dataIndex].date) : ''),
            label: (item) => (money ? `₹${item.parsed.y.toLocaleString('en-IN')}` : `${item.parsed.y} new`),
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: tick, maxTicksLimit: 6, font: { size: 11 }, maxRotation: 0, autoSkip: true },
        },
        y: {
          beginAtZero: true,
          grid: { color: grid, drawTicks: false },
          border: { display: false },
          ticks: {
            color: tick,
            maxTicksLimit: 4,
            precision: 0,
            font: { size: 11 },
            padding: 6,
            callback: (v) => (money ? inrShort(v) : v),
          },
        },
      },
    };

    return { chartData, options };
  }, [data, yKey, colorVar, money, isDark]);

  if (!data.length) return null;
  return (
    <div style={{ height }}>
      <Line data={chartData} options={options} />
    </div>
  );
}

export default TrendChart;
