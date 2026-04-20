import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Database } from 'lucide-react';
import { usePayroll } from '../context/PayrollContext';
import SummaryCards from '../components/SummaryCards';
import EmployeeTable from '../components/EmployeeTable';
import SalaryForm from '../components/SalaryForm';
import { seedSampleEmployees } from '../services/api';

export default function Dashboard() {
  const { employees, payrollRecords, filteredEmployees, loading, error, clearError, fetchEmployees } = usePayroll();
  const [showSalaryForm, setShowSalaryForm] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      await seedSampleEmployees();
      await fetchEmployees();
      setSeedMsg('Sample employees added!');
      setTimeout(() => setSeedMsg(''), 3000);
    } catch {
      setSeedMsg('Failed to seed data');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage your workforce and payroll</p>
          </div>
          <div className="flex items-center gap-3">
            {employees.length === 0 && (
              <button
                onClick={handleSeedData}
                disabled={seeding}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-60 transition"
              >
                <Database size={15} />
                {seeding ? 'Adding...' : 'Load Sample Data'}
              </button>
            )}
            <Link
              to="/payslips"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"
            >
              <FileText size={15} />
              View Payslips
            </Link>
            <button
              onClick={() => setShowSalaryForm(true)}
              disabled={employees.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-60 transition"
              title={employees.length === 0 ? 'Add an employee first' : ''}
            >
              <Plus size={15} />
              Generate Payslip
            </button>
          </div>
        </div>

        {seedMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
            {seedMsg}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-400 hover:text-red-600 font-medium">Dismiss</button>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        <div className="space-y-6">
          <SummaryCards employees={employees} payrollRecords={payrollRecords} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-3">
              <EmployeeTable employees={filteredEmployees} />
            </div>
          </div>

          {payrollRecords.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Payslips</h2>
                <Link to="/payslips" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View all →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider rounded-l-lg">Employee</th>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Period</th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Gross</th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider rounded-r-lg">Net Salary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {payrollRecords.slice(0, 5).map(record => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                              {record.employee_name.charAt(0)}
                            </div>
                            <span className="font-medium text-slate-900">{record.employee_name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">
                          {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][record.month - 1]} {record.year}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600 hidden md:table-cell">
                          ₹{record.gross_salary.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="font-semibold text-emerald-600">
                            ₹{record.net_salary.toLocaleString('en-IN')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {showSalaryForm && <SalaryForm onClose={() => setShowSalaryForm(false)} />}
    </div>
  );
}
