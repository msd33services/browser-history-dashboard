import React from "react";

const PAGE_SIZE = 50;

export default function Pagination({ page, setPage, total }) {
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="pagination-container" style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
      {/* Row range summary */}
      <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
        Showing <strong>{from.toLocaleString()}–{to.toLocaleString()}</strong> of <strong>{total.toLocaleString()}</strong> records
      </span>

      {/* Page buttons */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="btn-page"
        >
          ← Prev
        </button>

        <span className="page-indicator">
          Page {page} / {totalPages}
        </span>

        <button
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
          className="btn-page"
        >
          Next →
        </button>
      </div>
    </div>
  );
}