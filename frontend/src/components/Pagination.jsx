export default function Pagination({ currentPage, totalPages, onPageChange }) {
  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <button
        className="btn-secondary"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Prev
      </button>
      <span className="text-sm text-slate-300">
        {currentPage} / {totalPages}
      </span>
      <button
        className="btn-secondary"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
    </div>
  )
}
