export default function TaskCategorySwitcher({
  categories,
  selectedCategoryId,
  setSelectedCategoryId,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => setSelectedCategoryId("all")}
        className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
          selectedCategoryId === "all"
            ? "bg-[var(--primary0)] text-white"
            : "border border-border bg-background text-foreground hover:bg-secondary"
        }`}
      >
        All
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => setSelectedCategoryId(String(category.id))}
          className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
            String(selectedCategoryId) === String(category.id)
              ? "bg-[var(--primary0)] text-white"
              : "border border-border bg-background text-foreground hover:bg-secondary"
          }`}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
