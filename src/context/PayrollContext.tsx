import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { Employee, EmployeeFormData, PayrollRecord, SalaryFormData } from '../types';
import {
  getEmployees, addEmployee, updateEmployee, deleteEmployee,
  getPayrollRecords, addPayrollRecord, deletePayrollRecord
} from '../services/api';
import { useAuth } from './AuthContext';

interface PayrollContextType {
  employees: Employee[];
  payrollRecords: PayrollRecord[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filteredEmployees: Employee[];
  fetchEmployees: () => Promise<void>;
  fetchPayrollRecords: () => Promise<void>;
  createEmployee: (data: EmployeeFormData) => Promise<void>;
  editEmployee: (id: string, data: EmployeeFormData) => Promise<void>;
  removeEmployee: (id: string) => Promise<void>;
  createPayrollRecord: (data: SalaryFormData) => Promise<void>;
  removePayrollRecord: (id: string) => Promise<void>;
  clearError: () => void;
}

const PayrollContext = createContext<PayrollContextType | undefined>(undefined);

export function PayrollProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchEmployees = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchPayrollRecords = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await getPayrollRecords();
      setPayrollRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch payroll records');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchEmployees();
      fetchPayrollRecords();
    } else {
      setEmployees([]);
      setPayrollRecords([]);
    }
  }, [user, fetchEmployees, fetchPayrollRecords]);

  const createEmployee = async (data: EmployeeFormData) => {
    try {
      setLoading(true);
      const emp = await addEmployee(data);
      setEmployees(prev => [emp, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add employee');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const editEmployee = async (id: string, data: EmployeeFormData) => {
    try {
      setLoading(true);
      const emp = await updateEmployee(id, data);
      setEmployees(prev => prev.map(e => e.id === id ? emp : e));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update employee');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeEmployee = async (id: string) => {
    try {
      setLoading(true);
      await deleteEmployee(id);
      setEmployees(prev => prev.filter(e => e.id !== id));
      setPayrollRecords(prev => prev.filter(r => r.employee_id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete employee');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createPayrollRecord = async (data: SalaryFormData) => {
    try {
      setLoading(true);
      const record = await addPayrollRecord(data, employees);
      setPayrollRecords(prev => [record, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create payroll record');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removePayrollRecord = async (id: string) => {
    try {
      setLoading(true);
      await deletePayrollRecord(id);
      setPayrollRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete payroll record');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <PayrollContext.Provider value={{
      employees, payrollRecords, loading, error, searchTerm, setSearchTerm,
      filteredEmployees, fetchEmployees, fetchPayrollRecords, createEmployee,
      editEmployee, removeEmployee, createPayrollRecord, removePayrollRecord, clearError
    }}>
      {children}
    </PayrollContext.Provider>
  );
}

export function usePayroll() {
  const ctx = useContext(PayrollContext);
  if (!ctx) throw new Error('usePayroll must be used within PayrollProvider');
  return ctx;
}
