import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CheckCircle, XCircle, Eye, Mail, FileText, User, DollarSign, Calendar, Download, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface LoanApplication {
  id: string;
  user_id: string | null;
  client_email: string;
  client_name: string;
  client_phone: string;
  loan_amount: number;
  loan_purpose: string;
  loan_term: number | null;
  employment_status: string;
  monthly_income: number;
  employer_name: string;
  employment_duration: string;
  bank_name: string;
  account_number: string;
  id_document_url: string;
  payslip_url: string;
  bank_statement_url: string;
  proof_of_residence_url: string;
  status: 'pending' | 'approved' | 'declined';
  admin_notes: string;
  created_at: string;
  updated_at: string;
  approved_at?: string;
  declined_at?: string;
}

interface GroupedApplications {
  [key: string]: LoanApplication[];
}

const ApplicationManagement = () => {
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [declineMessage, setDeclineMessage] = useState('');
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [expandedUsers, setExpandedUsers] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: "Error",
        description: "Failed to fetch applications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const groupApplicationsByUser = (apps: LoanApplication[]): GroupedApplications => {
    const grouped: GroupedApplications = {};
    apps.forEach(app => {
      const key = app.user_id || app.client_email;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(app);
    });
    // Sort each group by created_at (oldest first, so first application is at index 0)
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    });
    return grouped;
  };

  const sendEmail = async (to: string, subject: string, message: string, type: 'approval' | 'decline') => {
    try {
      const { error } = await supabase.functions.invoke('send-application-email', {
        body: { to, subject, message, type }
      });

      if (error) throw error;
      
      toast({
        title: "Email Sent",
        description: `Email successfully sent to ${to}`,
      });
    } catch (error) {
      console.error('Error sending email:', error);
      toast({
        title: "Email Failed",
        description: "Failed to send email notification",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    if (!url) {
      toast({
        title: "Error",
        description: "Document not available",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "You must be logged in to download documents",
          variant: "destructive",
        });
        return;
      }

      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();

      if (roleError || !roleData) {
        toast({
          title: "Unauthorized",
          description: "You don't have permission to download documents",
          variant: "destructive",
        });
        return;
      }

      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Download Started",
        description: `Downloading ${filename}`,
      });
    } catch (error) {
      console.error("Error downloading document:", error);
      toast({
        title: "Download Error",
        description: "Failed to download document",
        variant: "destructive",
      });
    }
  };

  const handleApprove = async (application: LoanApplication) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "You must be logged in to approve applications",
          variant: "destructive",
        });
        return;
      }

      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();

      if (roleError || !roleData) {
        toast({
          title: "Unauthorized",
          description: "You don't have permission to approve applications",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('loan_applications')
        .update({ 
          status: 'approved',
          approved_at: new Date().toISOString(),
          approved_by: user.email || 'Admin'
        })
        .eq('id', application.id);

      if (error) throw error;

      await sendEmail(
        application.client_email,
        "Application Approved",
        `Dear ${application.client_name},\n\nGreat news! Your loan application for R${application.loan_amount.toLocaleString()} has been approved.\n\nNext steps will follow shortly. Our team will contact you within 24 hours to finalize the process.\n\nThank you for choosing Simanjemanje Finances.\n\nBest regards,\nSimanjemanje Finances Team`,
        'approval'
      );

      toast({
        title: "Application Approved",
        description: `${application.client_name}'s application has been approved`,
      });

      fetchApplications();
    } catch (error) {
      console.error('Error approving application:', error);
      toast({
        title: "Error",
        description: "Failed to approve application",
        variant: "destructive",
      });
    }
  };

  const handleDecline = async () => {
    if (!selectedApp || !declineMessage.trim()) {
      toast({
        title: "Validation Error",
        description: "Please provide a reason for declining",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "You must be logged in to decline applications",
          variant: "destructive",
        });
        return;
      }

      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();

      if (roleError || !roleData) {
        toast({
          title: "Unauthorized",
          description: "You don't have permission to decline applications",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('loan_applications')
        .update({ 
          status: 'declined',
          declined_at: new Date().toISOString(),
          declined_by: user.email || 'Admin',
          admin_notes: declineMessage
        })
        .eq('id', selectedApp.id);

      if (error) throw error;

      await sendEmail(
        selectedApp.client_email,
        "Application Declined",
        `Dear ${selectedApp.client_name},\n\nThank you for your interest in Simanjemanje Finances. After careful review, we are unable to approve your loan application at this time.\n\nReason: ${declineMessage}\n\nYou may reapply in the future when your circumstances change. If you have any questions, please feel free to contact us.\n\nBest regards,\nSimanjemanje Finances Team`,
        'decline'
      );

      toast({
        title: "Application Declined",
        description: `${selectedApp.client_name}'s application has been declined`,
      });

      setShowDeclineModal(false);
      setDeclineMessage('');
      setSelectedApp(null);
      fetchApplications();
    } catch (error) {
      console.error('Error declining application:', error);
      toast({
        title: "Error",
        description: "Failed to decline application",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Approved</Badge>;
      case 'declined':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Declined</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>;
    }
  };

  const toggleUserExpansion = (userId: string) => {
    setExpandedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const pendingApplications = applications.filter(app => app.status === 'pending');
  const processedApplications = applications.filter(app => app.status !== 'pending');
  
  const groupedPending = groupApplicationsByUser(pendingApplications);
  const groupedProcessed = groupApplicationsByUser(processedApplications);

  if (loading) {
    return <div className="flex justify-center py-8">Loading applications...</div>;
  }

  const renderApplicationCard = (app: LoanApplication, isFirst: boolean) => (
    <Card key={app.id} className="bg-gray-900 border-gray-800">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              <User className="h-5 w-5" />
              {app.client_name}
              {!isFirst && <Badge variant="outline" className="ml-2">Subsequent Loan</Badge>}
            </CardTitle>
            <CardDescription className="text-gray-400">
              Applied {new Date(app.created_at).toLocaleDateString()}
            </CardDescription>
          </div>
          {getStatusBadge(app.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" />
            <span className="text-white">R{app.loan_amount.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <span className="text-gray-300">{app.client_email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="text-gray-300">{app.loan_term ? `${app.loan_term} months` : 'N/A'}</span>
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          {isFirst && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="border-gray-600">
                  <Eye className="h-4 w-4 mr-1" />
                  View Full Details
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-gray-900 border-gray-800">
                <DialogHeader>
                  <DialogTitle className="text-white">Application Details</DialogTitle>
                  <DialogDescription>Complete application information</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-300">Full Name</Label>
                      <p className="text-white">{app.client_name}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Email</Label>
                      <p className="text-white">{app.client_email}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Phone</Label>
                      <p className="text-white">{app.client_phone || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Loan Amount</Label>
                      <p className="text-white">R{app.loan_amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Loan Term</Label>
                      <p className="text-white">{app.loan_term ? `${app.loan_term} months` : 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Purpose</Label>
                      <p className="text-white">{app.loan_purpose || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Employment Status</Label>
                      <p className="text-white">{app.employment_status || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Monthly Income</Label>
                      <p className="text-white">R{app.monthly_income?.toLocaleString() || 'N/A'}</p>
                    </div>
                    <div>
                      <Label className="text-gray-300">Employer</Label>
                      <p className="text-white">{app.employer_name || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-gray-300">Uploaded Documents</Label>
                    <div className="grid grid-cols-1 gap-2 mt-2">
                      {app.id_document_url && (
                        <div className="flex items-center justify-between p-2 bg-gray-800 rounded">
                          <div className="flex items-center gap-2 text-sm text-gray-300">
                            <FileText className="h-4 w-4" />
                            ID Document
                          </div>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleDownload(app.id_document_url, `${app.client_name}_ID.pdf`)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      {app.payslip_url && (
                        <div className="flex items-center justify-between p-2 bg-gray-800 rounded">
                          <div className="flex items-center gap-2 text-sm text-gray-300">
                            <FileText className="h-4 w-4" />
                            Payslip
                          </div>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleDownload(app.payslip_url, `${app.client_name}_Payslip.pdf`)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      {app.bank_statement_url && (
                        <div className="flex items-center justify-between p-2 bg-gray-800 rounded">
                          <div className="flex items-center gap-2 text-sm text-gray-300">
                            <FileText className="h-4 w-4" />
                            Bank Statement
                          </div>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleDownload(app.bank_statement_url, `${app.client_name}_BankStatement.pdf`)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      {app.proof_of_residence_url && (
                        <div className="flex items-center justify-between p-2 bg-gray-800 rounded">
                          <div className="flex items-center gap-2 text-sm text-gray-300">
                            <FileText className="h-4 w-4" />
                            Proof of Residence
                          </div>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => handleDownload(app.proof_of_residence_url, `${app.client_name}_ProofOfResidence.pdf`)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
          
          {app.status === 'pending' && (
            <>
              <Button 
                onClick={() => handleApprove(app)}
                className="bg-green-600 hover:bg-green-700 text-white"
                size="sm"
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Approve
              </Button>
              
              <Button 
                onClick={() => {
                  setSelectedApp(app);
                  setShowDeclineModal(true);
                }}
                variant="destructive"
                size="sm"
              >
                <XCircle className="h-4 w-4 mr-1" />
                Decline
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 text-primary">Application Management</h1>
        <p className="text-gray-400">Review and manage loan applications</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">Pending Applications ({Object.keys(groupedPending).length})</TabsTrigger>
          <TabsTrigger value="processed">Processed Applications ({Object.keys(groupedProcessed).length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {Object.keys(groupedPending).length === 0 ? (
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="py-8">
                <p className="text-center text-gray-400">No pending applications</p>
              </CardContent>
            </Card>
          ) : (
            Object.entries(groupedPending).map(([userId, userApps]) => {
              const firstApp = userApps[0];
              const otherApps = userApps.slice(1);
              
              return (
                <div key={userId} className="space-y-2">
                  {renderApplicationCard(firstApp, true)}
                  
                  {otherApps.length > 0 && (
                    <Collapsible
                      open={expandedUsers.includes(userId)}
                      onOpenChange={() => toggleUserExpansion(userId)}
                    >
                      <CollapsibleTrigger asChild>
                        <Button variant="outline" className="w-full border-gray-700 text-gray-300 hover:bg-gray-800">
                          {expandedUsers.includes(userId) ? (
                            <>
                              <ChevronUp className="h-4 w-4 mr-2" />
                              Hide {otherApps.length} other application{otherApps.length > 1 ? 's' : ''}
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4 mr-2" />
                              Show {otherApps.length} other application{otherApps.length > 1 ? 's' : ''}
                            </>
                          )}
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-2 mt-2">
                        {otherApps.map(app => renderApplicationCard(app, false))}
                      </CollapsibleContent>
                    </Collapsible>
                  )}
                </div>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="processed" className="space-y-4">
          {Object.keys(groupedProcessed).length === 0 ? (
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="py-8">
                <p className="text-center text-gray-400">No processed applications</p>
              </CardContent>
            </Card>
          ) : (
            Object.entries(groupedProcessed).map(([userId, userApps]) => {
              const firstApp = userApps[0];
              const otherApps = userApps.slice(1);
              
              return (
                <div key={userId} className="space-y-2">
                  {renderApplicationCard(firstApp, true)}
                  
                  {otherApps.length > 0 && (
                    <Collapsible
                      open={expandedUsers.includes(userId)}
                      onOpenChange={() => toggleUserExpansion(userId)}
                    >
                      <CollapsibleTrigger asChild>
                        <Button variant="outline" className="w-full border-gray-700 text-gray-300 hover:bg-gray-800">
                          {expandedUsers.includes(userId) ? (
                            <>
                              <ChevronUp className="h-4 w-4 mr-2" />
                              Hide {otherApps.length} other application{otherApps.length > 1 ? 's' : ''}
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4 mr-2" />
                              Show {otherApps.length} other application{otherApps.length > 1 ? 's' : ''}
                            </>
                          )}
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-2 mt-2">
                        {otherApps.map(app => renderApplicationCard(app, false))}
                      </CollapsibleContent>
                    </Collapsible>
                  )}
                </div>
              );
            })
          )}
        </TabsContent>
      </Tabs>

      {/* Decline Modal */}
      <Dialog open={showDeclineModal} onOpenChange={setShowDeclineModal}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white">Decline Application</DialogTitle>
            <DialogDescription>
              Send decline notification to {selectedApp?.client_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-gray-300">Email</Label>
              <Input 
                value={selectedApp?.client_email || ''} 
                disabled 
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">Subject</Label>
              <Input 
                value="Application Declined" 
                disabled 
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">Reason for Decline</Label>
              <Textarea
                value={declineMessage}
                onChange={(e) => setDeclineMessage(e.target.value)}
                placeholder="Please provide a reason for declining this application..."
                className="bg-gray-800 border-gray-700 text-white min-h-[100px]"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button 
                variant="outline" 
                onClick={() => setShowDeclineModal(false)}
                className="border-gray-600"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleDecline}
                disabled={!declineMessage.trim()}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <Mail className="h-4 w-4 mr-1" />
                Send & Decline
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApplicationManagement;