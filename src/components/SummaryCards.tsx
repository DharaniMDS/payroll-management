import { Users, DollarSign, TrendingUp, FileCheck } from 'lucide-react';
import { Employee, PayrollRecord, formatCurrency } from '../types';

interface SummaryCardsProps {
  employees: Employee[];
  payrollRecords: PayrollRecord[];
}

export default function SummaryCards({ employees, payrollRecords }: SummaryCardsProps) {
  const totalSalaryPaid = payrollRecords.reduce((sum, r) => sum + r.net_salary, 0);
  const totalGross = payrollRecords.reduce((sum, r) => sum + r.gross_salary, 0);
  const totalTax = payrollRecords.reduce((sum, r) => sum + r.tax_amount, 0);

  const cards = [
    {
      label: 'Total Employees',
      value: employees.length.toString(),
      icon: Users,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      trend: 'Active workforce',
    },
    {
      label: 'Total Salary Paid',
      value: formatCurrency(totalSalaryPaid),
      icon: DollarSign,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      trend: 'Net disbursed',
    },
    {
      label: 'Gross Payroll',
      value: formatCurrency(totalGross),
      icon: TrendingUp,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      trend: 'Before deductions',
    },
    {
      label: 'Total Tax Collected',
      value: formatCurrency(totalTax),
      icon: FileCheck,
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      trend: 'Slab-based',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, iconBg, iconColor, trend }) => (
        <div
          key={label}
          className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-xl font-bold text-slate-900 truncate">{value}</p>
              <p className="mt-1 text-xs text-slate-400">{trend}</p>
            </div>
            <div className={`${iconBg} p-2.5 rounded-xl flex-shrink-0 ml-3`}>
              <Icon size={20} className={iconColor} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
