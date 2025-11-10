
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import LoanCalculator from "./pages/LoanCalculator";
import Posters from "./pages/Posters";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import Applications from "./pages/admin/Applications";
import Clients from "./pages/admin/Clients";
import Documents from "./pages/admin/Documents";
import KycSettings from "./pages/admin/KycSettings";
import Tickets from "./pages/admin/Tickets";
import SeoManager from "./pages/admin/SeoManager";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import SecuritySettings from "./pages/SecuritySettings";
import Support from "./pages/Support";
import Notifications from "./pages/Notifications";
import Loans from "./pages/Loans";
import Transactions from "./pages/Transactions";

// Set up placeholder components for admin routes
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold mb-2 text-primary">{title}</h1>
      <p className="text-gray-400">This page is under development</p>
    </div>
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
      <p className="text-gray-300">This feature will be implemented after connecting to Supabase for backend functionality.</p>
    </div>
  </div>
);

// Set up placeholder components for user routes
const UserPlaceholderPage = ({ title }: { title: string }) => (
  <div className="min-h-screen bg-gray-50 flex flex-col dark:bg-gray-950">
    <UserNavbar />
    <main className="flex-1 container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h1>
        <p className="text-gray-500 dark:text-gray-400">This page is under development</p>
      </div>
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">This feature will be implemented after connecting to Supabase for backend functionality.</p>
      </div>
    </main>
    <UserFooter />
  </div>
);

// Import user components to make them available for the placeholder components
import UserNavbar from "./components/UserNavbar";
import UserFooter from "./components/UserFooter";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/loan-calculator" element={<LoanCalculator />} />
          <Route path="/posters" element={<Posters />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* User Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings/security" element={<SecuritySettings />} />
          <Route path="/loans" element={<Loans />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/support" element={<Support />} />
          <Route path="/notifications" element={<Notifications />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="applications" element={<Applications />} />
            <Route path="clients" element={<Clients />} />
            <Route path="documents" element={<Documents />} />
            
            {/* Loan Routes */}
            <Route path="loans/plans" element={<PlaceholderPage title="Loan Plans" />} />
            <Route path="loans/manage" element={<PlaceholderPage title="Manage Loans" />} />
            
            {/* Transaction Routes */}
            <Route path="transactions/deposits" element={<PlaceholderPage title="Deposits" />} />
            <Route path="transactions/withdrawals" element={<PlaceholderPage title="Withdrawals" />} />
            <Route path="transactions/gateways" element={<PlaceholderPage title="Payment Gateways" />} />
            
            {/* Support Routes */}
            <Route path="tickets" element={<Tickets />} />
            
            {/* Report Routes */}
            <Route path="reports/financial" element={<PlaceholderPage title="Financial Reports" />} />
            <Route path="reports/users" element={<PlaceholderPage title="User Reports" />} />
            
            {/* Content Routes */}
            <Route path="content/pages" element={<PlaceholderPage title="Manage Pages" />} />
            <Route path="content/sections" element={<PlaceholderPage title="Manage Sections" />} />
            <Route path="content/blog" element={<PlaceholderPage title="Blog Management" />} />
            
            {/* System Routes */}
            <Route path="system/kyc" element={<KycSettings />} />
            <Route path="system/notifications" element={<PlaceholderPage title="Notification Settings" />} />
            <Route path="system/languages" element={<PlaceholderPage title="Language Management" />} />
            <Route path="system/seo" element={<SeoManager />} />
            <Route path="system/gdpr" element={<PlaceholderPage title="GDPR Settings" />} />
            <Route path="system/css" element={<PlaceholderPage title="Custom CSS" />} />
            <Route path="system/settings" element={<PlaceholderPage title="General Settings" />} />
            <Route path="system/cron" element={<PlaceholderPage title="Cron Job Settings" />} />
            <Route path="system/logo" element={<PlaceholderPage title="Logo & Favicon Management" />} />
            <Route path="system/social" element={<PlaceholderPage title="Social Credentials" />} />
            <Route path="system/extensions" element={<PlaceholderPage title="Extensions Management" />} />
            <Route path="system/maintenance" element={<PlaceholderPage title="Maintenance Mode" />} />
            <Route path="system/config" element={<PlaceholderPage title="System Configuration" />} />
            <Route path="system/templates" element={<PlaceholderPage title="Manage Templates" />} />
          </Route>
          
          {/* Catch-all route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
