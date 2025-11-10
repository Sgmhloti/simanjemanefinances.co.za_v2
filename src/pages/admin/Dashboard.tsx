
import { BarChart, Users, ArrowUpRight, DollarSign, Target, FileText, CreditCard, Wallet, AlertTriangle, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const getMonthName = (monthIndex: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[monthIndex];
};

const AdminDashboard = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [repayments, setRepayments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalClients: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    totalLoanValue: 0
  });

  useEffect(() => {
    fetchApplications();
    fetchRepayments();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const apps = data || [];
      setApplications(apps);
      
      // Calculate stats
      const pending = apps.filter(app => app.status === 'pending').length;
      const approved = apps.filter(app => app.status === 'approved').length;
      const totalValue = apps
        .filter(app => app.status === 'approved')
        .reduce((sum, app) => sum + (app.loan_amount || 0), 0);
      
      setStats({
        totalClients: apps.length,
        pendingApplications: pending,
        approvedApplications: approved,
        totalLoanValue: totalValue
      });
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const fetchRepayments = async () => {
    try {
      const { data, error } = await supabase
        .from('repayments')
        .select('*')
        .order('payment_date', { ascending: false });

      if (error) throw error;
      setRepayments(data || []);
    } catch (error) {
      console.error('Error fetching repayments:', error);
    }
  };

  const getTotalLoanedAmount = () => {
    const approvedLoans = applications.filter(app => app.status === 'approved');
    return approvedLoans.reduce((sum, app) => sum + Number(app.loan_amount), 0);
  };

  const getTotalInterest = () => {
    const approvedLoans = applications.filter(app => app.status === 'approved');
    return approvedLoans.reduce((sum, app) => sum + (Number(app.loan_amount) * 0.38), 0);
  };

  const getTotalExpectedRepayment = () => {
    const approvedLoans = applications.filter(app => app.status === 'approved');
    return approvedLoans.reduce((sum, app) => sum + Number(app.total_repayment || app.loan_amount * 1.38), 0);
  };

  const getTotalPaid = () => {
    const paidLoans = applications.filter(app => app.status === 'approved' && app.payment_status === true);
    return paidLoans.reduce((sum, app) => sum + Number(app.total_repayment || app.loan_amount * 1.38), 0);
  };

  const getTotalBalance = () => {
    return getTotalExpectedRepayment() - getTotalPaid();
  };

  const getRevenueData = () => {
    const currentYear = new Date().getFullYear();
    const monthlyData: { [key: string]: { loaned: number, repaid: number } } = {};
    
    // Initialize all 12 months
    for (let i = 0; i < 12; i++) {
      monthlyData[i] = { loaned: 0, repaid: 0 };
    }
    
    // Calculate approved loans by month
    applications
      .filter(app => app.status === 'approved' && app.approved_at)
      .forEach(app => {
        const date = new Date(app.approved_at);
        if (date.getFullYear() === currentYear) {
          const month = date.getMonth();
          monthlyData[month].loaned += Number(app.loan_amount || 0);
        }
      });
    
    // Calculate repayments by month
    repayments.forEach(repayment => {
      const date = new Date(repayment.payment_date);
      if (date.getFullYear() === currentYear) {
        const month = date.getMonth();
        monthlyData[month].repaid += Number(repayment.amount || 0);
      }
    });
    
    // Convert to chart format
    return Object.keys(monthlyData).map(monthKey => {
      const monthIndex = parseInt(monthKey);
      const data = monthlyData[monthKey];
      return {
        name: getMonthName(monthIndex),
        loaned: data.loaned,
        repaid: data.repaid,
        revenue: data.repaid // Revenue is what we've received
      };
    });
  };

  const handleResetData = async () => {
    if (!confirm('Are you sure you want to reset all client data? This action cannot be undone.')) {
      return;
    }

    try {
      // Delete in order to respect foreign key constraints
      await supabase.from('application_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('documents').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('repayments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('loan_applications').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      toast.success('All client data has been reset');
      fetchApplications();
      fetchRepayments();
    } catch (error) {
      console.error('Error resetting data:', error);
      toast.error('Failed to reset data');
    }
  };

  // Get recent applications for display
  const recentApplications = applications.slice(0, 4).map(app => ({
    name: app.client_name,
    email: app.client_email,
    date: new Date(app.created_at).toLocaleDateString(),
    status: app.status
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-primary">Dashboard</h1>
          <p className="text-gray-400">Welcome to your admin dashboard</p>
        </div>
        <Button 
          variant="destructive" 
          onClick={handleResetData}
          className="flex items-center gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Reset All Data
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">
              Total Clients
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.totalClients}</div>
            <p className="text-xs text-green-500 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Total applications received
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">
              Total Loan Value
            </CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">R{stats.totalLoanValue.toLocaleString()}</div>
            <p className="text-xs text-green-500 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Approved loans total
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">
              Approved Loans
            </CardTitle>
            <CreditCard className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.approvedApplications}</div>
            <p className="text-xs text-green-500 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Successfully approved
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">
              Pending Requests
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.pendingApplications}</div>
            <p className="text-xs text-yellow-500 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Awaiting review
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        <Card className="bg-gray-900 border-gray-800 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-white">Revenue Overview</CardTitle>
            <CardDescription className="text-gray-400">Monthly revenue for current year</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={getRevenueData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis dataKey="name" stroke="#888" />
                  <YAxis stroke="#888" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    formatter={(value: number) => `R${value.toLocaleString()}`}
                  />
                  <Bar dataKey="loaned" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Loaned Amount" />
                  <Bar dataKey="repaid" fill="#10b981" radius={[4, 4, 0, 0]} name="Repaid Amount" />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Pending Applications</CardTitle>
            <CardDescription className="text-gray-400">Recent loan applications awaiting review</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {applications.filter(app => app.status === 'pending').slice(0, 3).map((app) => (
                <div key={app.id} className="flex justify-between items-center border-b border-gray-800 pb-3">
                  <div>
                    <p className="font-medium text-white">{app.client_name}</p>
                    <div className="flex items-center">
                      <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-900 text-yellow-300">
                        Loan Application
                      </span>
                      <span className="text-sm text-gray-400 ml-2">R{app.loan_amount?.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">{new Date(app.created_at).toLocaleDateString()}</div>
                </div>
              ))}
              {applications.filter(app => app.status === 'pending').length === 0 && (
                <p className="text-gray-400 text-center py-4">No pending applications</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Recent Clients</CardTitle>
            <CardDescription className="text-gray-400">Recently registered clients</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentApplications.map((client, i) => (
                <div key={i} className="flex justify-between items-center border-b border-gray-800 pb-3">
                  <div>
                    <p className="font-medium text-white">{client.name}</p>
                    <p className="text-sm text-gray-400">{client.email}</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs mt-1 ${
                      client.status === 'approved' ? 'bg-green-900 text-green-300' :
                      client.status === 'declined' ? 'bg-red-900 text-red-300' :
                      'bg-yellow-900 text-yellow-300'
                    }`}>
                      {client.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">{client.date}</div>
                </div>
              ))}
              {recentApplications.length === 0 && (
                <p className="text-gray-400 text-center py-4">No applications yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Financial Summary</CardTitle>
            <CardDescription className="text-gray-400">Approved loans with 38% interest</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-800">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-blue-500 mr-2" />
                <span className="text-white">Total Loaned Amount</span>
              </div>
              <span className="text-blue-500 font-medium">R{getTotalLoanedAmount().toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-800">
              <div className="flex items-center">
                <Target className="h-5 w-5 text-purple-500 mr-2" />
                <span className="text-white">Total Interest (38%)</span>
              </div>
              <span className="text-purple-500 font-medium">R{getTotalInterest().toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-800">
              <div className="flex items-center">
                <CreditCard className="h-5 w-5 text-cyan-500 mr-2" />
                <span className="text-white">Total Expected Repayment</span>
              </div>
              <span className="text-cyan-500 font-medium">R{getTotalExpectedRepayment().toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-800">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-white">Total Paid</span>
              </div>
              <span className="text-green-500 font-medium">R{getTotalPaid().toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Wallet className="h-5 w-5 text-orange-500 mr-2" />
                <span className="text-white">Total Balance</span>
              </div>
              <span className="text-orange-500 font-medium">R{getTotalBalance().toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
