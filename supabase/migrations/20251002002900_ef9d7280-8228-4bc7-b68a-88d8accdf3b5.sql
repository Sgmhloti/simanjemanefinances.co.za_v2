-- Phase 1: Fix Critical RLS Policies for loan_applications table

-- Drop existing insecure policies
DROP POLICY IF EXISTS "Anyone can insert loan applications" ON public.loan_applications;
DROP POLICY IF EXISTS "Admins can view all applications" ON public.loan_applications;
DROP POLICY IF EXISTS "Admins can update applications" ON public.loan_applications;

-- Create secure policy for inserting applications (authenticated users only)
CREATE POLICY "Authenticated users can insert own applications"
ON public.loan_applications
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL AND client_email = auth.email());

-- Create secure policy for users to view only their own applications
CREATE POLICY "Users can view own applications"
ON public.loan_applications
FOR SELECT
TO authenticated
USING (client_email = auth.email());

-- Create secure policy for admins to view all applications (using has_role function)
CREATE POLICY "Admins can view all applications"
ON public.loan_applications
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Create secure policy for admins to update applications (using has_role function)
CREATE POLICY "Admins can update applications"
ON public.loan_applications
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Create secure policy for admins to delete applications (using has_role function)
CREATE POLICY "Admins can delete applications"
ON public.loan_applications
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Fix application_history RLS policies
DROP POLICY IF EXISTS "Admins can view all history" ON public.application_history;
DROP POLICY IF EXISTS "Admins can insert history" ON public.application_history;

CREATE POLICY "Admins can view all history"
ON public.application_history
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert history"
ON public.application_history
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));