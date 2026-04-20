export interface Employee {
  id: string;
  user_id: string;
  name: string;
  department: string;
  position: string;
  email: string;
  created_at: string;
}

export interface PayrollRecord {
  id: string;
  user_id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  basic_salary: number;
  hra: number;
  allowances: number;
  deductions: number;
  gross_salary: number;
  tax_amount: number;
  net_salary: number;
  month: number;
  year: number;
  created_at: string;
}

export interface SalaryFormData {
  employee_id: string;
  basic_salary: string;
  hra: string;
  allowances: string;
  deductions: string;
  month: string;
  year: string;
}

export interface SalaryFormErrors {
  employee_id?: string;
  basic_salary?: string;
  hra?: string;
  allowances?: string;
  deductions?: string;
  month?: string;
  year?: string;
}

export interface EmployeeFormData {
  name: string;
  department: string;
  position: string;
  email: string;
}

export interface EmployeeFormErrors {
  name?: string;
  department?: string;
  position?: string;
  email?: string;
}

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DEPARTMENTS = [
  'Engineering', 'Sales', 'Marketing', 'Finance', 'HR', 'Operations', 'Design', 'Legal', 'Support'
];

export function calculateTax(grossSalary: number): number {
  if (grossSalary <= 25000) return 0;
  if (grossSalary <= 50000) return grossSalary * 0.05;
  if (grossSalary <= 100000) return grossSalary * 0.10;
  return grossSalary * 0.15;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}
