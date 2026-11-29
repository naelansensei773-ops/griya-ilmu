export async function exportToExcel(
  data: Record<string, unknown>[],
  filename: string,
  sheetName = "Data"
) {
  const XLSX = await import("xlsx");
  const ws = XLSX.utils.json_to_sheet(data);

  // Auto-width columns
  const cols = Object.keys(data[0] ?? {});
  ws["!cols"] = cols.map((key) => {
    const maxLen = Math.max(
      key.length,
      ...data.map((row) => String(row[key] ?? "").length)
    );
    return { wch: Math.min(maxLen + 2, 40) };
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}