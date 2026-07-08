const crmColumns = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description"
];

function ResultTable({ title, rows, columns = crmColumns, emptyText }) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-black text-ink">{title}</h2>
      <div className="table-frame">
        <table className="data-table">
          <thead>
            <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>{emptyText}</td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index} style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}>
                  {columns.map((column) => <td key={column}>{formatCell(row[column])}</td>)}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatCell(value) {
  if (value === null || value === undefined || String(value).trim() === "") return "—";
  return String(value);
}

export default ResultTable;
