-- Create documents table to store document metadata
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  loan_application_id UUID REFERENCES public.loan_applications(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  document_type TEXT NOT NULL, -- 'id_document', 'payslip', 'bank_statement', 'proof_of_residence'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- RLS Policies for documents table
CREATE POLICY "Users can view own documents"
  ON public.documents
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own documents"
  ON public.documents
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all documents"
  ON public.documents
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete documents"
  ON public.documents
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes
CREATE INDEX idx_documents_user_id ON public.documents(user_id);
CREATE INDEX idx_documents_loan_application_id ON public.documents(loan_application_id);

-- Create trigger for updated_at
CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for client documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('client_documents', 'client_documents', false);

-- Storage RLS policies for client_documents bucket
CREATE POLICY "Client documents upload policy"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'client_documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Client documents view own policy"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'client_documents' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Admin view client documents policy"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'client_documents' 
    AND has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admin delete client documents policy"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'client_documents' 
    AND has_role(auth.uid(), 'admin'::app_role)
  );