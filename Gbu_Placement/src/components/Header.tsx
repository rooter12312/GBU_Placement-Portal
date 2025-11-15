import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, User, Building2, MoreVertical, Home } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import gbuLogo from "/GBU logo.png";

const Header = () => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  const textItems = [
    "Gautam Buddha University",
    "An Ultimate Destination for Higher Learning",
    "GBU Placement Portal",
    "गौतम बुद्ध विश्वविद्यालय"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prevIndex) => (prevIndex + 1) % textItems.length);
    }, 3000); // Change text every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <header className="bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <style>{`
          .gbu-logo {
            height: 6rem;
            width: auto;
            background: transparent;
            object-fit: contain;
            filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.05));
            border-radius: 0.5rem;
          }
        `}</style>
        <div className="flex items-center justify-between">
          {/* Logo and University Details */}
          <div className="flex items-center gap-6">
            <img 
              src={gbuLogo} 
              alt="Gautam Buddha University Logo" 
              className="gbu-logo"
            />
            <div className="flex flex-col gap-1 min-h-[90px] justify-center">
              <div className="text-xl md:text-2xl font-bold text-primary h-8">
                {textItems[currentTextIndex]}
              </div>
              <style>{`
                @keyframes fadeInOut {
                  0% { opacity: 0; }
                  10% { opacity: 1; }
                  90% { opacity: 1; }
                  100% { opacity: 0; }
                }
                
                .fade-text {
                  animation: fadeInOut 3s ease-in-out;
                }
              `}</style>
            </div>
          </div>

          {/* Navigation and Sign In Options */}
          <div className="flex items-center gap-3">
            {/* Sign In/Register Options */}
            <div className="flex items-center gap-2">
              {/* Home Button - First */}
              <Link to="/">
                <Button 
                  variant="ghost" 
                  size="sm"
                >
                  <Home className="h-4 w-4" />
                  Home
                </Button>
              </Link>

              {/* Login Buttons - Link to Dedicated Pages */}
              <Link to="/student-login">
                <Button 
                  variant="student" 
                  size="sm"
                >
                  <User className="h-4 w-4" />
                  Student Login
                </Button>
              </Link>
              
              <Link to="/company-login">
                <Button 
                  variant="company" 
                  size="sm"
                >
                  <Building2 className="h-4 w-4" />
                  Company Login
                </Button>
              </Link>
              
              <Link to="/admin-login">
                <Button 
                  variant="admin" 
                  size="sm"
                >
                  <Shield className="h-4 w-4" />
                  Admin Login
                </Button>
              </Link>

              {/* More Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <MoreVertical className="h-4 w-4" />
                    More
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <a 
                      href="https://www.gbu.ac.in" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="cursor-pointer"
                    >
                      GBU Official Website
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <a 
                      href="https://hostels.gbu.ac.in/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="cursor-pointer"
                    >
                      GBU Hostel Website
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              {/* Register button removed from header per request */}
            </div>
          </div>
        </div>
      </div>
      </header>
    </>
  );
};

export default Header;