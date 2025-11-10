-- Add user_id and loan_term columns to loan_applications
ALTER TABLE public.loan_applications
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS loan_term integer;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_loan_applications_user_id ON public.loan_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_loan_applications_created_at ON public.loan_applications(created_at);

-- Update existing records to link user_id based on email
UPDATE public.loan_applications la
SET user_id = p.id
FROM public.profiles p
WHERE la.client_email = p.email AND la.user_id IS NULL;

-- Add comment
COMMENT ON COLUMN public.loan_applications.user_id IS 'Links application to authenticated user';
COMMENT ON COLUMN public.loan_applications.loan_term IS 'Loan term in months';