-- Create application status enum
CREATE TYPE application_status AS ENUM ('pending', 'approved', 'declined');

-- Create loan applications table
CREATE TABLE public.loan_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_email TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_phone TEXT,
  loan_amount DECIMAL(12,2) NOT NULL,
  loan_purpose TEXT,
  employment_status TEXT,
  monthly_income DECIMAL(12,2),
  employer_name TEXT,
  employment_duration TEXT,
  bank_name TEXT,
  account_number TEXT,
  id_document_url TEXT,
  payslip_url TEXT,
  bank_statement_url TEXT,
  proof_of_residence_url TEXT,
  status application_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  approved_at TIMESTAMP WITH TIME ZONE,
  declined_at TIMESTAMP WITH TIME ZONE,
  approved_by TEXT,
  declined_by TEXT
);

-- Create application history table for audit trail
CREATE TABLE public.application_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  old_status application_status,
  new_status application_status,
  notes TEXT,
  admin_user TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.loan_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_history ENABLE ROW LEVEL SECURITY;

-- Create policies for loan applications
CREATE POLICY "Anyone can insert loan applications" 
ON public.loan_applications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all applications" 
ON public.loan_applications 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can update applications" 
ON public.loan_applications 
FOR UPDATE 
USING (true);

-- Create policies for application history
CREATE POLICY "Admins can view all history" 
ON public.application_history 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert history" 
ON public.application_history 
FOR INSERT 
WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_loan_applications_updated_at
BEFORE UPDATE ON public.loan_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to log application status changes
CREATE OR REPLACE FUNCTION public.log_application_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.application_history (
      application_id, 
      action, 
      old_status, 
      new_status, 
      notes,
      admin_user
    )
    VALUES (
      NEW.id,
      CASE 
        WHEN NEW.status = 'approved' THEN 'Application Approved'
        WHEN NEW.status = 'declined' THEN 'Application Declined'
        ELSE 'Status Changed'
      END,
      OLD.status,
      NEW.status,
      NEW.admin_notes,
      COALESCE(NEW.approved_by, NEW.declined_by)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for logging status changes
CREATE TRIGGER log_application_status_change_trigger
AFTER UPDATE ON public.loan_applications
FOR EACH ROW
EXECUTE FUNCTION public.log_application_status_change();