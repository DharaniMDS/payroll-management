import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowLeft, FileText } from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import PayslipCard from '../components/PayslipCard';
import { MONTHS } from '../types';

const ALL = 'all';

export default function Payslips() {
  const { payrollRecords, employees, error, clearError } = usePayroll();
  const [search, setSearch] = useState('');
  const [filterEmployee, setFilterEmployee] = useState(ALL);
  const [filterMonth, setFilterMonth] = useState(ALL);
  const [filterYear, setFilterYear] = useState(ALL);

  const years = useMemo(() => {
    const unique = [...new Set(payrollRecords.map(r => r.year))].sort((a, b) => b - a);
    return unique;
  }, [payrollRecords]);

  const filtered = useMemo(() => {
    return payrollRecords.filter(record => {
      const matchesSearch =
        record.employee_name.toLowerCase().includes(search.toLowerCase()) ||
        record.department.toLowerCase().includes(search.toLowerCase());
      const matchesEmployee = filterEmployee === ALL || record.employee_id === filterEmployee;
      const matchesMonth = filterMonth === ALL || record.month === parseInt(filterMonth);
      const matchesYear = filterYear === ALL || record.year === parseInt(filterYear);
      return matchesSearch && matchesEmployee && matchesMonth && matchesYear;
    });
  }, [payrollRecords, search, filterEmployee, filterMonth, filterYear]);

  const totalNet = filtered.reduce((sum, r) => sum + r.net_salary, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Payslips</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {filtered.length} record{filtered.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-400 hover:text-red-600 font-medium">Dismiss</button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <SlidersHorizontal size={15} className="text-slate-400" />
            <span className="text-sm font-medium text-slate-600">Filter & Search</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, department..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
            <select
              value={filterEmployee}
              onChange={e => setFilterEmployee(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
            >
              <option value={ALL}>All Employees</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
            <select
              value={filterMonth}
              onChange={e => setFilterMonth(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
            >
              <option value={ALL}>All Months</option>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
            <select
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
            >
              <option value={ALL}>All Years</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {filtered.length > 0 && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl px-5 py-3 mb-6 flex items-center justify-between">
            <span className="text-sm text-blue-700 font-medium">
              Total net salary for filtered records:
            </span>
            <span className="text-lg font-bold text-blue-700">
              ₹{totalNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}

        {payrollRecords.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-slate-400" />
            </div>
            <h3 className="text-base font-semibold text-slate-700 mb-1">No Payslips Yet</h3>
            <p className="text-sm text-slate-400 mb-4">Generate payslips from the dashboard</p>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition"
            >
              Go to Dashboard
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Search size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No payslips match your filters</p>
            <button
              onClick={() => { setSearch(''); setFilterEmployee(ALL); setFilterMonth(ALL); setFilterYear(ALL); }}
              className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(record => (
              <PayslipCard key={record.id} record={record} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
