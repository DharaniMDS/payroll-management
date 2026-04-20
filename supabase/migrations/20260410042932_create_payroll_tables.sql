/*
  # Payroll Management Schema

  ## New Tables

  ### employees
  - `id` (uuid, primary key)
  - `user_id` (uuid, FK to auth.users) - owner of the record
  - `name` (text) - employee full name
  - `department` (text) - employee department
  - `position` (text) - employee job title
  - `email` (text) - employee email
  - `created_at` (timestamptz)

  ### payroll_records
  - `id` (uuid, primary key)
  - `user_id` (uuid, FK to auth.users) - owner of the record
  - `employee_id` (uuid, FK to employees)
  - `employee_name` (text) - denormalized for display
  - `basic_salary` (numeric) - base salary amount
  - `hra` (numeric) - house rent allowance
  - `allowances` (numeric) - other allowances
  - `deductions` (numeric) - manual deductions
  - `gross_salary` (numeric) - computed: basic + hra + allowances
  - `tax_amount` (numeric) - computed tax based on slab
  - `net_salary` (numeric) - computed: gross - deductions - tax
  - `month` (integer) - payroll month (1-12)
  - `year` (integer) - payroll year
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on both tables
  - Each user can only access their own data
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  department text NOT NULL DEFAULT '',
  position text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own employees"
  ON employees FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own employees"
  ON employees FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS payroll_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE NOT NULL,
  employee_name text NOT NULL,
  department text NOT NULL DEFAULT '',
  basic_salary numeric NOT NULL DEFAULT 0,
  hra numeric NOT NULL DEFAULT 0,
  allowances numeric NOT NULL DEFAULT 0,
  deductions numeric NOT NULL DEFAULT 0,
  gross_salary numeric NOT NULL DEFAULT 0,
  tax_amount numeric NOT NULL DEFAULT 0,
  net_salary numeric NOT NULL DEFAULT 0,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  year integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payroll records"
  ON payroll_records FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payroll records"
  ON payroll_records FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payroll records"
  ON payroll_records FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own payroll records"
  ON payroll_records FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_employees_user_id ON employees(user_id);
CREATE INDEX IF NOT EXISTS idx_payroll_records_user_id ON payroll_records(user_id);
CREATE INDEX IF NOT EXISTS idx_payroll_records_employee_id ON payroll_records(employee_id);
