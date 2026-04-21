import React from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function DailyChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "2rem", color: "var(--muted)", fontSize: "0.875rem" }}>
        No daily data — select a date range and apply filters to see the activity chart.
      </div>
    );
  }

  const chartData = {
    labels: data.map(d => d.day_of_month),
    datasets: [{
      label: "Visits per Day",
      data: data.map(d => d.visits),
      borderColor: "#2C687B",
      backgroundColor: "rgba(140, 199, 196, 0.15)",
      pointBackgroundColor: "#DB1A1A",
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2,
      pointRadius: 4,
      fill: true,
      tension: 0.35,
    }]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => ` ${ctx.parsed.y} visits`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: "#6b9aaa", font: { family: "Inter", size: 11 }, maxTicksLimit: 14 },
        grid: { color: "rgba(212, 230, 234, 0.5)" }
      },
      y: {
        ticks: { color: "#6b9aaa", font: { family: "Inter", size: 11 } },
        grid: { color: "rgba(212, 230, 234, 0.5)" },
        beginAtZero: true
      }
    }
  };

  return <Line data={chartData} options={options} />;
}
