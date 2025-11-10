-- Add RLS policies for user_roles table to allow admin management
-- Only admins can assign, modify, or remove roles

-- Allow admins to insert new role assignments
CREATE POLICY "Admins can assign roles"
  ON public.user_roles
  FOR INSERT
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to update role assignments
CREATE POLICY "Admins can modify roles"
  ON public.user_roles
  FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to delete role assignments
CREATE POLICY "Admins can remove roles"
  ON public.user_roles
  FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));