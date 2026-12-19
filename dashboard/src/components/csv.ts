export function formatCellForCsvExport(value: unknown): string {
  if (value == null) return "";
  if (Array.isArray(value)) {
    return value
      .map((item) => formatCellForCsvExport(item))
      .filter((part) => part.length > 0)
      .join(", ");
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const name = record.fullName ?? record.name ?? record.label;
    return name != null ? String(name).trim() : "";
  }
  return String(value);
}

export function toCsv(
  columns: { id: string; header: string }[],
  rows: Record<string, unknown>[],
): string {
  const quote = (raw: string) => `"${raw.replace(/"/g, '""')}"`;
  const header = columns.map((column) => quote(column.header)).join(",");
  const body = rows.map((row) =>
    columns.map((column) => quote(formatCellForCsvExport(row[column.id]))).join(","),
  );
  return [header, ...body].join("\n");
}

export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob(["\uFEFF" + content], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
