
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Search, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Clients = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedClient, setExpandedClient] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      // Fetch all users who have loan applications
      const { data: applications, error: appsError } = await supabase
        .from('loan_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (appsError) throw appsError;

      // Group applications by user_id
      const clientsMap = new Map();
      applications?.forEach((app) => {
        if (app.user_id) {
          if (!clientsMap.has(app.user_id)) {
            clientsMap.set(app.user_id, {
              user_id: app.user_id,
              client_name: app.client_name,
              client_email: app.client_email,
              client_phone: app.client_phone,
              applications: []
            });
          }
          clientsMap.get(app.user_id).applications.push(app);
        }
      });

      setClients(Array.from(clientsMap.values()));
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast({
        title: "Error",
        description: "Failed to fetch clients",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId: string, newStatus: 'approved' | 'declined') => {
    try {
      const updateData: any = {
        status: newStatus,
      };

      if (newStatus === 'approved') {
        updateData.approved_at = new Date().toISOString();
        updateData.approved_by = 'Admin';
      } else if (newStatus === 'declined') {
        updateData.declined_at = new Date().toISOString();
        updateData.declined_by = 'Admin';
      }

      const { error } = await supabase
        .from('loan_applications')
        .update(updateData)
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Application ${newStatus} successfully`,
      });

      fetchClients();
    } catch (error) {
      console.error('Error updating application:', error);
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    }
  };

  const handlePaymentToggle = async (applicationId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('loan_applications')
        .update({ payment_status: !currentStatus })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Payment marked as ${!currentStatus ? 'paid' : 'unpaid'}`,
      });

      fetchClients();
    } catch (error) {
      console.error('Error updating payment status:', error);
      toast({
        title: "Error",
        description: "Failed to update payment status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClient = async (userId: string, clientName: string) => {
    try {
      // Delete all loan applications for this user
      const { error: appsError } = await supabase
        .from('loan_applications')
        .delete()
        .eq('user_id', userId);

      if (appsError) throw appsError;

      toast({
        title: "Success",
        description: `${clientName}'s records deleted successfully`,
      });

      fetchClients();
    } catch (error) {
      console.error('Error deleting client:', error);
      toast({
        title: "Error",
        description: "Failed to delete client records",
        variant: "destructive",
      });
    }
  };

  const filteredClients = clients.filter(
    (client) =>
      client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.client_email.toLowerCase().includes(searchTerm.toLowerCase())
  );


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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-primary">Clients</h1>
          <p className="text-gray-400">View all clients and their loan applications</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
        <Input 
          placeholder="Search clients..." 
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-400">Loading clients...</p>
          </div>
        ) : filteredClients.length > 0 ? (
          filteredClients.map((client) => (
            <Collapsible
              key={client.user_id}
              open={expandedClient === client.user_id}
              onOpenChange={() => setExpandedClient(expandedClient === client.user_id ? null : client.user_id)}
            >
              <div className="border border-gray-800 rounded-lg bg-gray-900/60">
                <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-gray-800 transition-colors">
                  <div className="text-left flex-1">
                    <h3 className="font-semibold text-white">{client.client_name}</h3>
                    <p className="text-sm text-gray-400">{client.client_email}</p>
                    {client.client_phone && (
                      <p className="text-sm text-gray-400">{client.client_phone}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {client.applications.length} loan application{client.applications.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" onClick={(e) => e.stopPropagation()}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-gray-900 border-gray-800">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-white">Delete Client</AlertDialogTitle>
                          <AlertDialogDescription className="text-gray-400">
                            Are you sure you want to delete {client.client_name} and all their loan applications? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="bg-gray-800 text-white hover:bg-gray-700">Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteClient(client.user_id, client.client_name)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    {expandedClient === client.user_id ? (
                      <ChevronUp className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="p-4 pt-0 border-t border-gray-800">
                    <div className="space-y-3">
                      {client.applications.map((app: any, index: number) => (
                        <div 
                          key={app.id}
                          className="p-3 bg-gray-800/50 rounded border border-gray-700"
                        >
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-500">Loan Amount</p>
                              <p className="font-medium text-white">R{app.loan_amount.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Total Repayment (38% interest)</p>
                              <p className="font-medium text-white">R{(app.loan_amount * 1.38).toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Loan Term</p>
                              <p className="font-medium text-white">{app.loan_term ? `${app.loan_term} months` : 'Not specified'}</p>
                            </div>
                            {app.status === 'approved' && (
                              <div>
                                <p className="text-gray-500">Payment Status</p>
                                <Badge variant={app.payment_status ? "default" : "destructive"}>
                                  {app.payment_status ? "Paid" : "Unpaid"}
                                </Badge>
                              </div>
                            )}
                            <div>
                              <p className="text-gray-500">Status</p>
                              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded ${getStatusColor(app.status)}`}>
                                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                              </span>
                            </div>
                            <div>
                              <p className="text-gray-500">Application Date</p>
                              <p className="font-medium text-white">{new Date(app.created_at).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex gap-2">
                            {app.status === 'pending' ? (
                              <>
                                <Button 
                                  size="sm"
                                  onClick={() => handleStatusUpdate(app.id, 'approved')}
                                  className="bg-green-600 hover:bg-green-700 flex-1"
                                >
                                  Approve
                                </Button>
                                <Button 
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleStatusUpdate(app.id, 'declined')}
                                  className="flex-1"
                                >
                                  Decline
                                </Button>
                              </>
                            ) : app.status === 'approved' && (
                              <Button 
                                size="sm"
                                onClick={() => handlePaymentToggle(app.id, app.payment_status)}
                                variant={app.payment_status ? "outline" : "default"}
                                className="flex-1"
                              >
                                {app.payment_status ? "Mark as Unpaid" : "Mark as Paid"}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))
        ) : (
          <div className="text-center py-8 text-gray-400">
            {searchTerm ? 'No clients found matching your search.' : 'No clients yet.'}
          </div>
        )}
      </div>
    </div>
  );
};

export default Clients;
