-- Create repayments table
CREATE TABLE public.repayments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  loan_application_id uuid NOT NULL REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  amount numeric NOT NULL CHECK (amount > 0),
  payment_date timestamp with time zone NOT NULL DEFAULT now(),
  payment_method text,
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.repayments ENABLE ROW LEVEL SECURITY;

-- Users can view their own repayments
CREATE POLICY "Users can view own repayments"
ON public.repayments
FOR SELECT
USING (user_id = auth.uid());

-- Users can insert their own repayments
CREATE POLICY "Users can insert own repayments"
ON public.repayments
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Admins can view all repayments
CREATE POLICY "Admins can view all repayments"
ON public.repayments
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can insert repayments
CREATE POLICY "Admins can insert all repayments"
ON public.repayments
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admins can update repayments
CREATE POLICY "Admins can update repayments"
ON public.repayments
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can delete repayments
CREATE POLICY "Admins can delete repayments"
ON public.repayments
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_repayments_updated_at
BEFORE UPDATE ON public.repayments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();