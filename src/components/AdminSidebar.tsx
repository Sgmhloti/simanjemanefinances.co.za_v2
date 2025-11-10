
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  ChevronDown, 
  ChevronRight, 
  CreditCard,
  ListChecks,
  Wallet,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Globe,
  MessageSquare,
  User,
  Bell,
  PanelLeft,
  Layers,
  Shield,
  Languages,
  SearchCode,
  UserCheck,
  Brush
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const SidebarItem = ({ 
  icon: Icon, 
  title, 
  active, 
  path 
}: { 
  icon: React.ElementType; 
  title: string; 
  active: boolean; 
  path: string;
}) => (
  <Link
    to={path}
    className={`flex items-center py-3 px-4 rounded-lg transition-colors ${
      active
        ? "bg-primary/10 text-primary"
        : "text-gray-400 hover:bg-gray-800 hover:text-gray-300"
    }`}
  >
    <Icon className="h-5 w-5 mr-3" />
    <span>{title}</span>
  </Link>
);

const SidebarGroup = ({ 
  icon: Icon, 
  title, 
  children, 
  defaultOpen = false 
}: { 
  icon: React.ElementType; 
  title: string; 
  children: React.ReactNode; 
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="mb-2">
      <button
        className="flex items-center justify-between w-full py-3 px-4 text-gray-400 hover:text-gray-300"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center">
          <Icon className="h-5 w-5 mr-3" />
          <span>{title}</span>
        </div>
        {isOpen ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </button>
      {isOpen && <div className="ml-4 pl-4 border-l border-gray-700">{children}</div>}
    </div>
  );
};

const AdminSidebar = () => {
  const location = useLocation();
  const path = location.pathname;

  return (
    <aside className="w-64 bg-gray-900 h-screen overflow-y-auto fixed top-0 left-0 pt-16 shadow-lg border-r border-gray-800">
      <div className="px-4 py-6">
        <div className="mb-8 space-y-1">
          <SidebarItem
            icon={LayoutDashboard}
            title="Dashboard"
            active={path === "/admin"}
            path="/admin"
          />
          
          <SidebarItem
            icon={FileText}
            title="Applications"
            active={path === "/admin/applications"}
            path="/admin/applications"
          />
          
          <SidebarItem
            icon={Users}
            title="Clients"
            active={path === "/admin/clients"}
            path="/admin/clients"
          />
          
          <SidebarItem
            icon={FileText}
            title="Client Documents"
            active={path === "/admin/documents"}
            path="/admin/documents"
          />

          <SidebarGroup icon={CreditCard} title="Loans" defaultOpen={path.includes("/admin/loans")}>
            <SidebarItem
              icon={ListChecks}
              title="Loan Plans"
              active={path === "/admin/loans/plans"}
              path="/admin/loans/plans"
            />
            <SidebarItem
              icon={CreditCard}
              title="Manage Loans"
              active={path === "/admin/loans/manage"}
              path="/admin/loans/manage"
            />
          </SidebarGroup>

          <SidebarGroup icon={Wallet} title="Transactions" defaultOpen={path.includes("/admin/transactions")}>
            <SidebarItem
              icon={ArrowDown}
              title="Deposits"
              active={path === "/admin/transactions/deposits"}
              path="/admin/transactions/deposits"
            />
            <SidebarItem
              icon={ArrowUp}
              title="Withdrawals"
              active={path === "/admin/transactions/withdrawals"}
              path="/admin/transactions/withdrawals"
            />
            <SidebarItem
              icon={Wallet}
              title="Payment Gateways"
              active={path === "/admin/transactions/gateways"}
              path="/admin/transactions/gateways"
            />
          </SidebarGroup>

          <SidebarItem
            icon={MessageSquare}
            title="Support Tickets"
            active={path === "/admin/tickets"}
            path="/admin/tickets"
          />

          <SidebarGroup icon={BarChart3} title="Reports" defaultOpen={path.includes("/admin/reports")}>
            <SidebarItem
              icon={FileText}
              title="Financial Reports"
              active={path === "/admin/reports/financial"}
              path="/admin/reports/financial"
            />
            <SidebarItem
              icon={Users}
              title="User Reports"
              active={path === "/admin/reports/users"}
              path="/admin/reports/users"
            />
          </SidebarGroup>

          <SidebarGroup icon={Globe} title="Content" defaultOpen={path.includes("/admin/content")}>
            <SidebarItem
              icon={PanelLeft}
              title="Manage Pages"
              active={path === "/admin/content/pages"}
              path="/admin/content/pages"
            />
            <SidebarItem
              icon={Layers}
              title="Manage Sections"
              active={path === "/admin/content/sections"}
              path="/admin/content/sections"
            />
            <SidebarItem
              icon={FileText}
              title="Blog"
              active={path === "/admin/content/blog"}
              path="/admin/content/blog"
            />
          </SidebarGroup>

          <SidebarGroup icon={Settings} title="System" defaultOpen={path.includes("/admin/system")}>
            <SidebarItem
              icon={Shield}
              title="KYC Settings"
              active={path === "/admin/system/kyc"}
              path="/admin/system/kyc"
            />
            <SidebarItem
              icon={Bell}
              title="Notifications"
              active={path === "/admin/system/notifications"}
              path="/admin/system/notifications"
            />
            <SidebarItem
              icon={Languages}
              title="Languages"
              active={path === "/admin/system/languages"}
              path="/admin/system/languages"
            />
            <SidebarItem
              icon={SearchCode}
              title="SEO Manager"
              active={path === "/admin/system/seo"}
              path="/admin/system/seo"
            />
            <SidebarItem
              icon={UserCheck}
              title="GDPR Settings"
              active={path === "/admin/system/gdpr"}
              path="/admin/system/gdpr"
            />
            <SidebarItem
              icon={Brush}
              title="Custom CSS"
              active={path === "/admin/system/css"}
              path="/admin/system/css"
            />
            <SidebarItem
              icon={Settings}
              title="General Settings"
              active={path === "/admin/system/settings"}
              path="/admin/system/settings"
            />
          </SidebarGroup>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
