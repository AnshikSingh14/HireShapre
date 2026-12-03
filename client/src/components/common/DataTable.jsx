const DataTable = ({ columns, data, emptyMessage = "No records found." }) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center text-muted py-4 bg-white rounded-3 border">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="table-responsive bg-white rounded-3 border shadow-sm">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="small text-uppercase text-muted">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row._id || idx}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
