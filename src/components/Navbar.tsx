
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-navblue py-5 px-6 md:px-10 sticky top-0 z-50">
      <div className="container mx-auto">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <img 
                src={logo} 
                alt="Simanjemanje Finances Logo" 
                className="w-16 h-16 object-contain"
              />
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link to="/loan-calculator" className="text-white hover:text-gray-300 transition-colors">Loan Calculator</Link>
            <a href="#services" className="text-white hover:text-gray-300 transition-colors">Services</a>
            <a href="#about" className="text-white hover:text-gray-300 transition-colors">About Us</a>
            <a href="#testimonials" className="text-white hover:text-gray-300 transition-colors">Testimonials</a>
            <a href="#team" className="text-white hover:text-gray-300 transition-colors">Our Team</a>
            <Link to="/login">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white mr-2">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-primary text-white hover:bg-primary/90">
                Register
              </Button>
            </Link>
          </div>
          
          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button 
              variant="ghost" 
              className="text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mt-4 py-4 lg:hidden flex flex-col space-y-4 border-t border-gray-700">
            <Link to="/loan-calculator" className="text-white hover:text-gray-300 transition-colors">Loan Calculator</Link>
            <a href="#services" className="text-white hover:text-gray-300 transition-colors">Services</a>
            <a href="#about" className="text-white hover:text-gray-300 transition-colors">About Us</a>
            <a href="#testimonials" className="text-white hover:text-gray-300 transition-colors">Testimonials</a>
            <a href="#team" className="text-white hover:text-gray-300 transition-colors">Our Team</a>
            <Link to="/login">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white w-full mb-2">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-primary text-white hover:bg-primary/90 w-full">
                Register
              </Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
