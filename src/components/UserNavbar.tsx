
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Bell, CreditCard, HelpCircle, LogOut, Menu, MessageSquare, Shield, User, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const UserNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 py-4 px-6 shadow-sm">
      <div className="container mx-auto">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/dashboard" className="text-primary font-bold text-2xl">
              Simanjemanje
            </Link>
            
            {/* Desktop navigation links */}
            <div className="hidden md:flex ml-10 space-x-6">
              <Link to="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                Dashboard
              </Link>
              <Link to="/loans" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                Loans
              </Link>
              <Link to="/transactions" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                Transactions
              </Link>
              <Link to="/support" className="text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                Support
              </Link>
            </div>
          </div>
          
          {/* Desktop user menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/notifications">
              <Button variant="outline" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
              </Button>
            </Link>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline-block text-gray-700 dark:text-gray-300">John Doe</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Link to="/profile" className="flex items-center w-full">
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link to="/settings/security" className="flex items-center w-full">
                    <Shield className="h-4 w-4 mr-2" />
                    Security
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link to="/transactions" className="flex items-center w-full">
                    <Wallet className="h-4 w-4 mr-2" />
                    Transactions
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link to="/loans" className="flex items-center w-full">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Loans
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link to="/support" className="flex items-center w-full">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Support
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  <span className="text-red-500">Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" className="text-gray-700 dark:text-gray-300">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="py-4">
                  <div className="flex items-center mb-6 pb-6 border-b border-gray-200 dark:border-gray-800">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <div className="ml-3">
                      <p className="font-medium text-gray-900 dark:text-white">John Doe</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">john.doe@example.com</p>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <Link to="/dashboard" className="block py-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                      Dashboard
                    </Link>
                    <Link to="/loans" className="block py-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                      Loans
                    </Link>
                    <Link to="/transactions" className="block py-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                      Transactions
                    </Link>
                    <Link to="/profile" className="block py-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                      Profile
                    </Link>
                    <Link to="/settings/security" className="block py-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                      Security
                    </Link>
                    <Link to="/support" className="block py-2 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primary">
                      Support
                    </Link>
                    
                    <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-800">
                      <button onClick={handleLogout} className="block py-2 text-red-500 w-full text-left">
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default UserNavbar;
