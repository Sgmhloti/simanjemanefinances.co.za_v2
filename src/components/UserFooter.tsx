
import { Link } from "react-router-dom";
import { Facebook, MessageSquare, Linkedin } from "lucide-react";

const UserFooter = () => {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-8 px-6">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Simanjemanje</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Your trusted financial partner for loans, deposits, and wealth management.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-primary">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="https://wa.me/YOUR_NUMBER" className="text-gray-400 hover:text-primary">
                <MessageSquare className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase mb-4">Services</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/loans" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Personal Loans
                </Link>
              </li>
              <li>
                <Link to="/loans" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Business Loans
                </Link>
              </li>
              <li>
                <Link to="/transactions" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Deposits
                </Link>
              </li>
              <li>
                <Link to="/transactions" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Withdrawals
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase mb-4">Company</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/team" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/careers" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Careers
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase mb-4">Support</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/support" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-200 dark:border-gray-800 mt-8 pt-8 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Simanjemanje Finances. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default UserFooter;
