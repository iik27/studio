
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as XLSX from 'xlsx';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function exportToExcel(sheets: { [sheetName: string]: any[] }, fileName: string) {
  const workbook = XLSX.utils.book_new();
  for (const sheetName in sheets) {
    if (Object.prototype.hasOwnProperty.call(sheets, sheetName)) {
      const worksheet = XLSX.utils.json_to_sheet(sheets[sheetName]);
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    }
  }
  XLSX.writeFile(workbook, `${fileName}_${new Date().toLocaleDateString('id-ID', {day: '2-digit', month: '2-digit', year: 'numeric'})}.xlsx`);
}

    