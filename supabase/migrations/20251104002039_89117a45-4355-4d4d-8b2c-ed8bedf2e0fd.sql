-- Add expiry_date to documents table
ALTER TABLE public.documents
ADD COLUMN expiry_date timestamp with time zone;

-- Create kyc_settings table for configurable verification rules
CREATE TABLE public.kyc_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  auto_verification_enabled boolean NOT NULL DEFAULT false,
  auto_approve_complete boolean NOT NULL DEFAULT false,
  reverification_frequency_months integer NOT NULL DEFAULT 12,
  min_documents_required integer NOT NULL DEFAULT 4,
  require_id_verification boolean NOT NULL DEFAULT true,
  require_address_verification boolean NOT NULL DEFAULT false,
  require_bank_verification boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create kyc_audit_log table for tracking all KYC actions
CREATE TABLE public.kyc_audit_log (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id uuid REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  document_id uuid REFERENCES public.documents(id) ON DELETE SET NULL,
  admin_user_id uuid,
  action text NOT NULL,
  details jsonb,
  ip_address text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create kyc_alerts table for compliance alerts
CREATE TABLE public.kyc_alerts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id uuid REFERENCES public.loan_applications(id) ON DELETE CASCADE,
  alert_type text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  message text NOT NULL,
  is_resolved boolean NOT NULL DEFAULT false,
  resolved_at timestamp with time zone,
  resolved_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create kyc_analytics table for storing verification metrics
CREATE TABLE public.kyc_analytics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL DEFAULT CURRENT_DATE,
  total_verifications integer NOT NULL DEFAULT 0,
  auto_approved integer NOT NULL DEFAULT 0,
  manual_reviews integer NOT NULL DEFAULT 0,
  avg_verification_time_hours numeric,
  fraud_flags integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(date)
);

-- Enable RLS on new tables
ALTER TABLE public.kyc_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for kyc_settings
CREATE POLICY "Admins can view KYC settings"
ON public.kyc_settings FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert KYC settings"
ON public.kyc_settings FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update KYC settings"
ON public.kyc_settings FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for kyc_audit_log
CREATE POLICY "Admins can view audit log"
ON public.kyc_audit_log FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert audit log"
ON public.kyc_audit_log FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for kyc_alerts
CREATE POLICY "Admins can view KYC alerts"
ON public.kyc_alerts FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert KYC alerts"
ON public.kyc_alerts FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update KYC alerts"
ON public.kyc_alerts FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for kyc_analytics
CREATE POLICY "Admins can view KYC analytics"
ON public.kyc_analytics FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert KYC analytics"
ON public.kyc_analytics FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update KYC analytics"
ON public.kyc_analytics FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Triggers for updated_at
CREATE TRIGGER update_kyc_settings_updated_at
BEFORE UPDATE ON public.kyc_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default KYC settings
INSERT INTO public.kyc_settings (
  auto_verification_enabled,
  auto_approve_complete,
  reverification_frequency_months,
  min_documents_required
) VALUES (
  false,
  false,
  12,
  4
);

-- Create indexes for performance
CREATE INDEX idx_kyc_audit_log_application ON public.kyc_audit_log(application_id);
CREATE INDEX idx_kyc_audit_log_created ON public.kyc_audit_log(created_at DESC);
CREATE INDEX idx_kyc_alerts_application ON public.kyc_alerts(application_id);
CREATE INDEX idx_kyc_alerts_unresolved ON public.kyc_alerts(is_resolved) WHERE is_resolved = false;
CREATE INDEX idx_documents_expiry ON public.documents(expiry_date) WHERE expiry_date IS NOT NULL;