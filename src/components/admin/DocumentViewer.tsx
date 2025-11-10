import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Document {
  id: string;
  user_id: string;
  loan_application_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number | null;
  document_type: string;
  created_at: string;
  client_name?: string;
  client_email?: string;
}

const DocumentViewer = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select(`
          *,
          loan_applications!inner(client_name, client_email)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const enrichedData = (data || []).map((doc: any) => ({
        ...doc,
        client_name: doc.loan_applications?.client_name,
        client_email: doc.loan_applications?.client_email,
      }));

      setDocuments(enrichedData);
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast({
        title: "Error",
        description: "Failed to fetch documents",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSignedUrl = async (filePath: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('client_documents')
        .createSignedUrl(filePath, 3600); // 1 hour expiry

      if (error) throw error;
      return data.signedUrl;
    } catch (error) {
      console.error('Error getting signed URL:', error);
      toast({
        title: "Error",
        description: "Failed to access document",
        variant: "destructive",
      });
      return null;
    }
  };

  const handleView = async (doc: Document) => {
    const signedUrl = await getSignedUrl(doc.file_path);
    if (signedUrl) {
      window.open(signedUrl, '_blank');
    }
  };

  const handleDownload = async (doc: Document) => {
    const signedUrl = await getSignedUrl(doc.file_path);
    if (signedUrl) {
      try {
        const response = await fetch(signedUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = doc.file_name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast({
          title: "Download Started",
          description: `Downloading ${doc.file_name}`,
        });
      } catch (error) {
        console.error('Error downloading document:', error);
        toast({
          title: "Download Failed",
          description: "Failed to download document",
          variant: "destructive",
        });
      }
    }
  };

  const getDocumentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      id_document: 'ID Document',
      payslip: 'Payslip',
      bank_statement: 'Bank Statement',
      proof_of_residence: 'Proof of Residence',
    };
    return labels[type] || type;
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white">Client Documents</CardTitle>
        <CardDescription className="text-gray-400">
          All documents uploaded by clients for loan applications
        </CardDescription>
      </CardHeader>
      <CardContent>
        {documents.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No documents uploaded yet</p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700"
              >
                <div className="flex items-center gap-3 flex-1">
                  <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-medium truncate">{doc.file_name}</p>
                      <Badge variant="outline" className="text-xs whitespace-nowrap">
                        {getDocumentTypeLabel(doc.document_type)}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                      <span>{doc.client_name}</span>
                      <span>{doc.client_email}</span>
                      <span>{formatFileSize(doc.file_size)}</span>
                      <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 ml-3 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleView(doc)}
                    className="border-gray-600 hover:bg-gray-700"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDownload(doc)}
                    className="border-gray-600 hover:bg-gray-700"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentViewer;
