import { useState, useEffect } from 'react';
import { X, Calculator } from 'lucide-react';
import { SalaryFormData, SalaryFormErrors, MONTHS, calculateTax, formatCurrency } from '../types';
import { usePayroll } from '../context/PayrollContext';

interface SalaryFormProps {
  onClose: () => void;
}

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - i);

const TAX_SLABS = [
  { range: '₹0 – ₹25,000', rate: '0%' },
  { range: '₹25,001 – ₹50,000', rate: '5%' },
  { range: '₹50,001 – ₹1,00,000', rate: '10%' },
  { range: 'Above ₹1,00,000', rate: '15%' },
];

export default function SalaryForm({ onClose }: SalaryFormProps) {
  const { employees, createPayrollRecord } = usePayroll();

  const [form, setForm] = useState<SalaryFormData>({
    employee_id: '',
    basic_salary: '',
    hra: '',
    allowances: '',
    deductions: '',
    month: String(new Date().getMonth() + 1),
    year: String(currentYear),
  });

  const [errors, setErrors] = useState<SalaryFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const basic = parseFloat(form.basic_salary) || 0;
  const hra = parseFloat(form.hra) || 0;
  const allowances = parseFloat(form.allowances) || 0;
  const deductions = parseFloat(form.deductions) || 0;
  const grossSalary = basic + hra + allowances;
  const taxAmount = calculateTax(grossSalary);
  const netSalary = grossSalary - deductions - taxAmount;

  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(''), 3000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  const validate = (): boolean => {
    const errs: SalaryFormErrors = {};
    if (!form.employee_id) errs.employee_id = 'Please select an employee';
    if (!form.basic_salary || parseFloat(form.basic_salary) <= 0)
      errs.basic_salary = 'Basic salary must be greater than 0';
    if (form.hra && parseFloat(form.hra) < 0) errs.hra = 'HRA cannot be negative';
    if (form.allowances && parseFloat(form.allowances) < 0) errs.allowances = 'Allowances cannot be negative';
    if (form.deductions && parseFloat(form.deductions) < 0) errs.deductions = 'Deductions cannot be negative';
    if (!form.month) errs.month = 'Month is required';
    if (!form.year) errs.year = 'Year is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await createPayrollRecord(form);
      setSuccessMsg('Payroll record created successfully!');
      setForm({
        employee_id: '',
        basic_salary: '',
        hra: '',
        allowances: '',
        deductions: '',
        month: String(new Date().getMonth() + 1),
        year: String(currentYear),
      });
      setErrors({});
      setTimeout(onClose, 1500);
    } catch {
      // handled in context
    } finally {
      setSaving(false);
    }
  };

  const numericField = (
    key: keyof SalaryFormData,
    label: string,
    placeholder: string,
    hint?: string
  ) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          className={`w-full pl-7 pr-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
            errors[key] ? 'border-red-400 bg-red-50' : 'border-slate-300'
          }`}
        />
      </div>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      {errors[key] && <p className="mt-1 text-xs text-red-500">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calculator size={16} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Generate Payslip</h2>
              <p className="text-xs text-slate-400">Calculate and save salary details</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition">
            <X size={18} />
          </button>
        </div>

        {successMsg && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Employee</label>
              <select
                value={form.employee_id}
                onChange={e => setForm(f => ({ ...f, employee_id: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                  errors.employee_id ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              >
                <option value="">Select employee...</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} — {emp.department}
                  </option>
                ))}
              </select>
              {errors.employee_id && <p className="mt-1 text-xs text-red-500">{errors.employee_id}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Month</label>
              <select
                value={form.month}
                onChange={e => setForm(f => ({ ...f, month: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                  errors.month ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              >
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
              <select
                value={form.year}
                onChange={e => setForm(f => ({ ...f, year: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                  errors.year ? 'border-red-400 bg-red-50' : 'border-slate-300'
                }`}
              >
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Salary Components</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {numericField('basic_salary', 'Basic Salary *', '0.00', 'Base pay amount')}
              {numericField('hra', 'House Rent Allowance (HRA)', '0.00', 'Optional')}
              {numericField('allowances', 'Other Allowances', '0.00', 'Travel, food, etc.')}
              {numericField('deductions', 'Manual Deductions', '0.00', 'PF, ESI, loans, etc.')}
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <Calculator size={14} />
              Salary Breakdown
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Gross Salary</span>
                <span className="font-semibold text-slate-900">{formatCurrency(grossSalary)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Tax (slab-based)</span>
                <span className="font-medium text-rose-600">- {formatCurrency(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Manual Deductions</span>
                <span className="font-medium text-amber-600">- {formatCurrency(deductions)}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between">
                <span className="font-semibold text-slate-900">Net Salary</span>
                <span className={`font-bold text-base ${netSalary >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatCurrency(netSalary)}
                </span>
              </div>
            </div>
          </div>

          <details className="text-xs text-slate-400">
            <summary className="cursor-pointer font-medium text-slate-500 hover:text-slate-700">
              Tax Slab Reference
            </summary>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {TAX_SLABS.map(({ range, rate }) => (
                <div key={range} className="flex justify-between bg-slate-50 px-3 py-1.5 rounded-lg">
                  <span>{range}</span>
                  <span className="font-semibold text-slate-600">{rate}</span>
                </div>
              ))}
            </div>
          </details>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {saving ? 'Generating...' : 'Generate Payslip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
