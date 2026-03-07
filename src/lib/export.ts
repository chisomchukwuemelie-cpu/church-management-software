/**
 * Converts an array of objects to CSV format and triggers a browser download.
 * @param data Array of objects to export
 * @param filename Desired filename (without .csv extension)
 */
export function downloadAsCsv(data: any[], filename: string) {
    if (!data || data.length === 0) {
        console.warn("No data provided for CSV export");
        return;
    }

    // Extract headers from the first object
    const headers = Object.keys(data[0]);

    // Create CSV rows
    const csvRows = [
        headers.join(','), // Header row
        ...data.map(row =>
            headers.map(header => {
                const value = row[header];
                // Escape commas and wrap in quotes if necessary
                const stringValue = value === null || value === undefined ? '' : String(value);
                return stringValue.includes(',') ? `"${stringValue.replace(/"/g, '""')}"` : stringValue;
            }).join(',')
        )
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    // Create temporary link and trigger download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
