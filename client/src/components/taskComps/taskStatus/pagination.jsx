export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="rounded-2 border border-border px-4 py-2 text-sm disabled:opacity-50"
      >
        Previous
      </button>

      {pages.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPageChange(item)}
          className={`h-10 min-w-10 rounded-2 border px-3 text-sm ${
            item === page
              ? "border-[var(--primary0)] bg-[var(--primary0)] text-[var(--primary0-foreground)]"
              : "border-border"
          }`}
        >
          {item}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="rounded-2 border border-border px-4 py-2 text-sm disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}
