import { supabase } from '../lib/supabase';
import { Employee, EmployeeFormData, PayrollRecord, SalaryFormData, calculateTax } from '../types';

export async function getEmployees(): Promise<Employee[]> {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function addEmployee(formData: EmployeeFormData): Promise<Employee> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('employees')
    .insert({ ...formData, user_id: user.id })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateEmployee(id: string, formData: EmployeeFormData): Promise<Employee> {
  const { data, error } = await supabase
    .from('employees')
    .update(formData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteEmployee(id: string): Promise<void> {
  const { error } = await supabase
    .from('employees')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function getPayrollRecords(): Promise<PayrollRecord[]> {
  const { data, error } = await supabase
    .from('payroll_records')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function addPayrollRecord(
  formData: SalaryFormData,
  employees: Employee[]
): Promise<PayrollRecord> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const employee = employees.find(e => e.id === formData.employee_id);
  if (!employee) throw new Error('Employee not found');

  const basic = parseFloat(formData.basic_salary) || 0;
  const hra = parseFloat(formData.hra) || 0;
  const allowances = parseFloat(formData.allowances) || 0;
  const deductions = parseFloat(formData.deductions) || 0;
  const grossSalary = basic + hra + allowances;
  const taxAmount = calculateTax(grossSalary);
  const netSalary = grossSalary - deductions - taxAmount;

  const record = {
    user_id: user.id,
    employee_id: formData.employee_id,
    employee_name: employee.name,
    department: employee.department,
    basic_salary: basic,
    hra,
    allowances,
    deductions,
    gross_salary: grossSalary,
    tax_amount: taxAmount,
    net_salary: netSalary,
    month: parseInt(formData.month),
    year: parseInt(formData.year),
  };

  const { data, error } = await supabase
    .from('payroll_records')
    .insert(record)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deletePayrollRecord(id: string): Promise<void> {
  const { error } = await supabase
    .from('payroll_records')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function seedSampleEmployees(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const sampleEmployees = [
    { name: 'Arjun Sharma', department: 'Engineering', position: 'Senior Developer', email: 'arjun.sharma@company.com', user_id: user.id },
    { name: 'Priya Nair', department: 'Marketing', position: 'Marketing Manager', email: 'priya.nair@company.com', user_id: user.id },
    { name: 'Rahul Gupta', department: 'Finance', position: 'Financial Analyst', email: 'rahul.gupta@company.com', user_id: user.id },
    { name: 'Sneha Patel', department: 'HR', position: 'HR Specialist', email: 'sneha.patel@company.com', user_id: user.id },
    { name: 'Vikram Singh', department: 'Sales', position: 'Sales Lead', email: 'vikram.singh@company.com', user_id: user.id },
  ];

  await supabase.from('employees').insert(sampleEmployees);
}
