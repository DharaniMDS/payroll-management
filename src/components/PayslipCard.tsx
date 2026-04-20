import { useRef, useState } from 'react';
import { Download, Trash2, Building2 } from 'lucide-react';
import { PayrollRecord, MONTHS, formatCurrency } from '../types';
import { usePayroll } from '../context/PayrollContext';

interface PayslipCardProps {
  record: PayrollRecord;
}

export default function PayslipCard({ record }: PayslipCardProps) {
  const { removePayrollRecord } = usePayroll();
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const monthName = MONTHS[record.month - 1];
  const employeeInitial = record.employee_name.charAt(0).toUpperCase();

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const [html2canvas, { jsPDF }] = await Promise.all([
        import('html2canvas').then(m => m.default),
        import('jspdf'),
      ]);

      if (!cardRef.current) return;
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
      pdf.save(`payslip-${record.employee_name.replace(/\s+/g, '-')}-${monthName}-${record.year}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await removePayrollRecord(record.id);
    } finally {
      setDeleting(false);
    }
  };

  const rows = [
    { label: 'Basic Salary', value: formatCurrency(record.basic_salary), type: 'earning' },
    { label: 'HRA', value: formatCurrency(record.hra), type: 'earning' },
    { label: 'Other Allowances', value: formatCurrency(record.allowances), type: 'earning' },
    { label: 'Gross Salary', value: formatCurrency(record.gross_salary), type: 'gross' },
    { label: 'Tax Deduction', value: formatCurrency(record.tax_amount), type: 'deduction' },
    { label: 'Other Deductions', value: formatCurrency(record.deductions), type: 'deduction' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div ref={cardRef}>
        <div className="bg-blue-600 px-5 py-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Building2 size={14} className="text-blue-200" />
                <span className="text-blue-200 text-xs font-medium tracking-wide uppercase">PayrollPro</span>
              </div>
              <h3 className="text-white font-bold text-base">{record.employee_name}</h3>
              <p className="text-blue-200 text-xs mt-0.5">{record.department}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-200 text-xs">Pay Period</p>
              <p className="text-white font-semibold text-sm">{monthName} {record.year}</p>
              <div className="mt-2 w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm">
                {employeeInitial}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 space-y-2">
          {rows.map(({ label, value, type }) => (
            <div
              key={label}
              className={`flex justify-between items-center py-1 ${
                type === 'gross' ? 'border-t border-b border-dashed border-slate-200 py-2' : ''
              }`}
            >
              <span className={`text-xs font-medium ${
                type === 'gross' ? 'text-slate-700 font-semibold' : 'text-slate-500'
              }`}>
                {label}
              </span>
              <span className={`text-sm font-semibold ${
                type === 'earning' ? 'text-slate-700' :
                type === 'deduction' ? 'text-rose-500' :
                'text-slate-900'
              }`}>
                {value}
              </span>
            </div>
          ))}

          <div className="mt-3 pt-3 border-t-2 border-blue-100 flex justify-between items-center">
            <div>
              <p className="text-xs text-slate-400">Net Salary</p>
              <p className="text-base font-bold text-emerald-600">{formatCurrency(record.net_salary)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Issued</p>
              <p className="text-xs text-slate-600 font-medium">
                {new Date(record.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-4 flex gap-2 mt-auto pt-2 border-t border-slate-50">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 rounded-xl hover:bg-blue-100 disabled:opacity-60 transition"
        >
          <Download size={13} />
          {downloading ? 'Generating...' : 'Download PDF'}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl disabled:opacity-60 transition"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
