import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, XCircle, Plus } from "lucide-react";
import UserNavbar from "@/components/UserNavbar";
import UserFooter from "@/components/UserFooter";
import LoanApplicationForm from "@/components/LoanApplicationForm";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Loans = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [repayments, setRepayments] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchApplications();
    fetchRepayments();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: "Error",
        description: "Failed to fetch loan applications",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRepayments = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('repayments')
        .select('*')
        .eq('user_id', user.id)
        .order('payment_date', { ascending: false });

      if (error) throw error;
      setRepayments(data || []);
    } catch (error) {
      console.error('Error fetching repayments:', error);
    }
  };

  const getTotalPaid = (applicationId: string) => {
    return repayments
      .filter(r => r.loan_application_id === applicationId)
      .reduce((sum, r) => sum + Number(r.amount), 0);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'declined':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'declined':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <UserNavbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Loans</h1>
            <p className="text-muted-foreground">Manage your loan applications</p>
          </div>
          <Button onClick={() => setShowLoanForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Apply for Loan
          </Button>
        </div>

        <div className="grid gap-6">
          {loading ? (
            <Card>
              <CardContent className="py-12">
                <p className="text-muted-foreground text-center">Loading loan applications...</p>
              </CardContent>
            </Card>
          ) : applications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">You haven't applied for any loans yet</p>
                <Button onClick={() => setShowLoanForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Apply for Your First Loan
                </Button>
              </CardContent>
            </Card>
          ) : (
            applications.map((loan) => {
              const totalPaid = getTotalPaid(loan.id);
              const totalAmount = loan.status === 'approved' ? Number(loan.loan_amount) * 1.38 : Number(loan.loan_amount);
              const remaining = totalAmount - totalPaid;

              return (
                <Card key={loan.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          R{loan.loan_amount.toLocaleString()}
                          <Badge variant={getStatusColor(loan.status)} className="flex items-center gap-1">
                            {getStatusIcon(loan.status)}
                            {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                          </Badge>
                        </CardTitle>
                        <CardDescription>
                          {loan.loan_purpose || 'Personal Loan'} • Applied {new Date(loan.created_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      {loan.loan_term && (
                        <Badge variant="outline">{loan.loan_term} months</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Application Status</p>
                        <p className="font-medium text-foreground">
                          {loan.status === 'approved' && loan.approved_at && `Approved on ${new Date(loan.approved_at).toLocaleDateString()}`}
                          {loan.status === 'declined' && loan.declined_at && `Declined on ${new Date(loan.declined_at).toLocaleDateString()}`}
                          {loan.status === 'pending' && 'Under Review'}
                        </p>
                      </div>
                      
                      {loan.status === 'approved' && (
                        <>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Total Repayment (38% interest)</p>
                            <p className="font-medium text-foreground">R{totalAmount.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Total Paid</p>
                            <p className="font-medium text-green-600 dark:text-green-400">R{totalPaid.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Remaining Balance</p>
                            <p className="font-medium text-foreground">R{remaining.toLocaleString()}</p>
                          </div>
                        </>
                      )}
                    </div>

                    {loan.admin_notes && (
                      <div className="mt-4 p-3 bg-muted rounded-md">
                        <p className="text-xs font-medium text-foreground mb-1">Admin Notes:</p>
                        <p className="text-sm text-muted-foreground">{loan.admin_notes}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>
      <UserFooter />
      <LoanApplicationForm 
        isOpen={showLoanForm} 
        onClose={() => {
          setShowLoanForm(false);
          fetchApplications();
        }} 
      />
    </div>
  );
};

export default Loans;
