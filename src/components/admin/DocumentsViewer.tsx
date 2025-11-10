import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  file_size: number;
  document_type: string;
  created_at: string;
  client_name?: string;
  client_email?: string;
}

const DocumentsViewer = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingDoc, setDownloadingDoc] = useState<string | null>(null);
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
      
      const docsWithClientInfo = (data || []).map((doc: any) => ({
        ...doc,
        client_name: doc.loan_applications?.client_name,
        client_email: doc.loan_applications?.client_email
      }));
      
      setDocuments(docsWithClientInfo);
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

  const getSignedUrl = async (filePath: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from('client_documents')
        .createSignedUrl(filePath, 3600); // 1 hour expiry

      if (error) throw error;
      return data.signedUrl;
    } catch (error) {
      console.error('Error creating signed URL:', error);
      toast({
        title: "Error",
        description: "Failed to generate document URL",
        variant: "destructive",
      });
      return null;
    }
  };

  const handleView = async (filePath: string, fileName: string) => {
    setDownloadingDoc(filePath);
    try {
      const signedUrl = await getSignedUrl(filePath);
      if (signedUrl) {
        window.open(signedUrl, '_blank');
        toast({
          title: "Opening Document",
          description: `Opening ${fileName}`,
        });
      }
    } catch (error) {
      console.error('Error viewing document:', error);
      toast({
        title: "Error",
        description: "Failed to open document",
        variant: "destructive",
      });
    } finally {
      setDownloadingDoc(null);
    }
  };

  const handleDownload = async (filePath: string, fileName: string) => {
    setDownloadingDoc(filePath);
    try {
      const signedUrl = await getSignedUrl(filePath);
      if (signedUrl) {
        // Create a temporary link to trigger download
        const link = document.createElement('a');
        link.href = signedUrl;
        link.download = fileName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: "Download Started",
          description: `Downloading ${fileName}`,
        });
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Error",
        description: "Failed to download document",
        variant: "destructive",
      });
    } finally {
      setDownloadingDoc(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getDocumentTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      'id_document': 'ID Document',
      'payslip': 'Payslip',
      'bank_statement': 'Bank Statement',
      'proof_of_residence': 'Proof of Residence'
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Client Documents
        </CardTitle>
        <CardDescription className="text-gray-400">
          All documents uploaded by clients ({documents.length} total)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {documents.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No documents uploaded yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-800">
                  <TableHead className="text-gray-300">Client</TableHead>
                  <TableHead className="text-gray-300">Document Type</TableHead>
                  <TableHead className="text-gray-300">File Name</TableHead>
                  <TableHead className="text-gray-300">Size</TableHead>
                  <TableHead className="text-gray-300">Upload Date</TableHead>
                  <TableHead className="text-gray-300 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id} className="border-gray-800">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-white font-medium">{doc.client_name}</span>
                        <span className="text-gray-400 text-sm">{doc.client_email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {getDocumentTypeLabel(doc.document_type)}
                    </TableCell>
                    <TableCell className="text-gray-300">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span className="truncate max-w-[200px]">{doc.file_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {formatFileSize(doc.file_size)}
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gray-600"
                          onClick={() => handleView(doc.file_path, doc.file_name)}
                          disabled={downloadingDoc === doc.file_path}
                        >
                          {downloadingDoc === doc.file_path ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gray-600"
                          onClick={() => handleDownload(doc.file_path, doc.file_name)}
                          disabled={downloadingDoc === doc.file_path}
                        >
                          {downloadingDoc === doc.file_path ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Download className="h-4 w-4 mr-1" />
                              Download
                            </>
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentsViewer;
