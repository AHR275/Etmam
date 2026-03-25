export default function GroupBoard({ children, className = "" }) {
  return (
    <div
      className={`
        grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4
        items-start
        ${className}
      `}
    >
      {children}
    </div>
  );
}