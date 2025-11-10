-- Add payment_status and total_repayment columns to loan_applications
ALTER TABLE public.loan_applications 
ADD COLUMN IF NOT EXISTS payment_status boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS total_repayment numeric GENERATED ALWAYS AS (loan_amount * 1.38) STORED;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_loan_applications_payment_status ON public.loan_applications(payment_status);
CREATE INDEX IF NOT EXISTS idx_loan_applications_user_id ON public.loan_applications(user_id);