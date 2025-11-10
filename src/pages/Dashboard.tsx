
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Clock, CheckCircle, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import UserNavbar from "@/components/UserNavbar";
import UserFooter from "@/components/UserFooter";
import LoanApplicationForm from "@/components/LoanApplicationForm";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const hasApprovedLoan = (applications: any[]) => {
  return applications.some(app => app.status === 'approved');
};

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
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
        description: "Failed to fetch applications",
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

  const getRemainingBalance = (applicationId: string, loanAmount: number) => {
    const totalPaid = getTotalPaid(applicationId);
    return loanAmount - totalPaid;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'declined':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'declined':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col dark:bg-gray-950">
      <UserNavbar />
      <main className="flex-1 container mx-auto px-4 py-4 md:py-8 max-w-full overflow-x-hidden">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 md:mb-6">
            <div className="mb-4 md:mb-0">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
              <p className="text-gray-500 dark:text-gray-400">Welcome back</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" className="bg-white dark:bg-gray-900 text-sm">
                <Shield className="h-4 w-4 mr-2" />
                Enable 2FA
              </Button>
              <Link to="/profile">
                <Button variant="outline" className="bg-white dark:bg-gray-900 text-sm">
                  Profile Settings
                </Button>
              </Link>
            </div>
          </div>
          
        </div>
        
        <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="w-full mb-4 md:mb-6 bg-white dark:bg-gray-900 grid grid-cols-2">
            <TabsTrigger value="overview" className="text-sm">Overview</TabsTrigger>
            <TabsTrigger value="loans" className="text-sm">Loan History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4 md:space-y-6">
            <div className="grid gap-4 md:gap-6 lg:grid-cols-1">
              <Card className="bg-white dark:bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-lg md:text-xl text-gray-900 dark:text-white">Recent Application</CardTitle>
                  <CardDescription className="text-gray-500 dark:text-gray-400">Your most recent loan application</CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-6">
                      <p className="text-gray-500 dark:text-gray-400">Loading...</p>
                    </div>
                  ) : applications.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between border-b border-gray-100 dark:border-gray-800 pb-3 gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate">{applications[0].loan_purpose || 'Personal Loan'}</p>
                          <div className="flex flex-wrap items-center mt-1 gap-2">
                            <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded ${getStatusColor(applications[0].status)}`}>
                              {getStatusIcon(applications[0].status)}
                              {applications[0].status.charAt(0).toUpperCase() + applications[0].status.slice(1)}
                            </span>
                            <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                              Applied: {new Date(applications[0].created_at).toLocaleDateString()}
                            </span>
                            {applications[0].loan_term && (
                              <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                Term: {applications[0].loan_term} months
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="sm:text-right">
                          <p className="font-bold text-gray-900 dark:text-white">R{applications[0].loan_amount.toLocaleString()}</p>
                          {applications[0].admin_notes && applications[0].status === 'declined' && (
                            <p className="text-xs sm:text-sm text-red-500 dark:text-red-400 mt-1">{applications[0].admin_notes}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-gray-500 dark:text-gray-400">No applications yet</p>
                      <Button className="mt-2 text-sm" onClick={() => setShowLoanForm(true)}>
                        Apply for a Loan
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="loans" className="space-y-4 md:space-y-6">
            <Card className="bg-white dark:bg-gray-900">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-lg md:text-xl text-gray-900 dark:text-white">Your Loan Applications</CardTitle>
                    <CardDescription className="text-gray-500 dark:text-gray-400">View all your loan history</CardDescription>
                  </div>
                  <Button onClick={() => setShowLoanForm(true)} className="text-sm">
                    {hasApprovedLoan(applications) ? "New Loan" : "Apply for a Loan"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-6">
                    <p className="text-gray-500 dark:text-gray-400">Loading...</p>
                  </div>
                ) : applications.length > 0 ? (
                  <div className="space-y-2">
                    {applications.map((app, index) => (
                      <Collapsible
                        key={app.id}
                        open={expandedIndex === index}
                        onOpenChange={() => setExpandedIndex(expandedIndex === index ? null : index)}
                      >
                        <div className="border border-gray-200 dark:border-gray-800 rounded-lg">
                          <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="text-left">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-gray-900 dark:text-white">
                                    R{app.loan_amount.toLocaleString()}
                                  </span>
                                  <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded ${getStatusColor(app.status)}`}>
                                    {getStatusIcon(app.status)}
                                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {new Date(app.created_at).toLocaleDateString()} • {app.loan_term ? `${app.loan_term} months` : 'Term not specified'}
                                </p>
                              </div>
                            </div>
                            {expandedIndex === index ? (
                              <ChevronUp className="h-5 w-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-gray-400" />
                            )}
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="p-4 pt-0 space-y-3 border-t border-gray-200 dark:border-gray-800">
                              <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                  <p className="text-gray-500 dark:text-gray-400">Status</p>
                                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded ${getStatusColor(app.status)}`}>
                                    {getStatusIcon(app.status)}
                                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                  </span>
                                </div>
                                 <div>
                                   <p className="text-gray-500 dark:text-gray-400">Applied Date</p>
                                   <p className="font-medium text-gray-900 dark:text-white">{new Date(app.created_at).toLocaleDateString()}</p>
                                 </div>
                                 <div>
                                   <p className="text-gray-500 dark:text-gray-400">Loan Term</p>
                                   <p className="font-medium text-gray-900 dark:text-white">{app.loan_term ? `${app.loan_term} months` : 'Not specified'}</p>
                                 </div>
                                 {app.status === 'approved' && (
                                   <>
                                     <div>
                                       <p className="text-gray-500 dark:text-gray-400">Total Repayment (38% interest)</p>
                                       <p className="font-medium text-gray-900 dark:text-white">R{(app.loan_amount * 1.38).toLocaleString()}</p>
                                     </div>
                                     <div>
                                       <p className="text-gray-500 dark:text-gray-400">Payment Status</p>
                                       <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded ${
                                         app.payment_status 
                                           ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                                           : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                       }`}>
                                         {app.payment_status ? 'Paid' : 'Unpaid'}
                                       </span>
                                     </div>
                                   </>
                                 )}
                              </div>
                              {app.admin_notes && (
                                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Admin Notes</p>
                                  <p className="text-sm text-gray-900 dark:text-white">{app.admin_notes}</p>
                                </div>
                              )}
                              {app.status === 'approved' && app.approved_at && (
                                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded">
                                  <p className="text-xs text-green-600 dark:text-green-400 mb-1">Approved on {new Date(app.approved_at).toLocaleDateString()}</p>
                                </div>
                              )}
                              {app.status === 'declined' && app.declined_at && (
                                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded">
                                  <p className="text-xs text-red-600 dark:text-red-400 mb-1">Declined on {new Date(app.declined_at).toLocaleDateString()}</p>
                                </div>
                              )}
                            </div>
                          </CollapsibleContent>
                        </div>
                      </Collapsible>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-500 dark:text-gray-400">No applications yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <UserFooter />
      <LoanApplicationForm 
        isOpen={showLoanForm} 
        onClose={() => {
          setShowLoanForm(false);
          fetchApplications(); // Refresh applications after closing form
        }} 
      />
    </div>
  );
};

export default Dashboard;