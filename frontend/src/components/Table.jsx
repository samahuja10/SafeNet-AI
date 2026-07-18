export default function Table({ columns, data }) {
  return (
    <div className="overflow-x-auto rounded-2xl">
      <table className="min-w-full overflow-hidden rounded-2xl">
        <thead className="bg-white/10">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left text-sm font-medium text-slate-300">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="glass">
          {data.map((row, idx) => (
            <tr key={row.id || idx} className="border-t border-white/10">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-sm text-slate-200">
                  {Array.isArray(row[col.key]) ? row[col.key].join(', ') : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
