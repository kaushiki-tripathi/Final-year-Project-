import React, { useState, useEffect } from "react";
import AuthStatus from "./AuthStatus";
import { FaTrainSubway } from "react-icons/fa6";
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout as apiLogout } from '../api/apiService';
import LiveTrackerControl from "./LiveTrackerControl";

// (Your icons are unchanged)
const RailShieldIcon = () => (
  <div className="flex items-center justify-center bg-white rounded-full p-1 shadow-md">
    <FaTrainSubway className="h-7 w-7 text-teal-600" />
  </div>
);
const MenuIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// --- Define our navigation links ---
const passengerLinks = [
  { name: "Home", path: "/" },
  { name: "Safety Alerts", path: "/alerts" },
  { name: "Emergency Contacts", path: "/contacts" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

const adminLinks = [
  { name: "Dashboard", path: "/admin" },
  { name: "Live Tracking", path: "/live" },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  // This effect correctly checks the user's role
  useEffect(() => {
    const checkAuth = () => {
      const userStorage = sessionStorage.getItem("user");
      const token = sessionStorage.getItem("accessToken");
      
      if (userStorage && token) {
        try {
          const user = JSON.parse(userStorage);
          setUserRole(user.role); 
        } catch (e) {
          setUserRole(null);
        }
      } else {
        setUserRole(null);
      }
    };
    
    checkAuth(); 
    
    window.addEventListener("authChange", checkAuth);
    // Note: 'storage' event does not work for sessionStorage
    
    return () => {
      window.removeEventListener("authChange", checkAuth);
    };
  }, [location.pathname]); // Re-check on navigation


  // (Mobile link handlers are unchanged)
  const handleMobileLinkClick = (path) => {
    navigate(path);
    setIsOpen(false);
  };
  
  const handleMobileLogout = async () => {
    setIsOpen(false);
    try { 
      await apiLogout(); 
    } catch { /* ignore */ }
    
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    
    window.dispatchEvent(new Event("authChange")); 
    alert("Logged out successfully.");
    navigate("/login");
  };

  // Determine which links to show based on role
  const navLinks = userRole === 'Admin' ? adminLinks : passengerLinks;

  return (
    <nav className="bg-gradient-to-r from-emerald-900 via-teal-600 to-teal-900 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm-px-6 lg-px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* --- THIS IS THE FIX ---
              The 'to' prop now checks the user's role.
              If Admin, it links to /admin. Otherwise, it links to /
          --- */}
          <Link 
            to={userRole === 'Admin' ? '/admin' : '/'} 
            className="flex items-center cursor-pointer ml-2 sm:ml-4" 
            onClick={() => setIsOpen(false)}
          >
            <RailShieldIcon />
            <span className="ml-2 text-2xl font-bold text-white tracking-wide drop-shadow-md">
              RailShield
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="relative text-white font-medium cursor-pointer group"
              >
                {link.name}
                <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-emerald-300 transition-all group-hover:w-full"></span>
              </Link>
            ))}
            
            <AuthStatus/> 
          </div>

          {/* Mobile Menu Icon */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-teal-500 focus:outline-none"
            >
              {isOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden bg-white shadow-md transition-all duration-300 ease-in-out ${isOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0 overflow-hidden"}`}>
        <div className="px-4 pt-3 pb-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => handleMobileLinkClick(link.path)}
              className="block w-full text-left text-gray-900 hover:text-emerald-500 font-medium cursor-pointer"
            >
              {link.name}
            </button>
          ))}
          
          {userRole ? (
            <button
              onClick={handleMobileLogout}
              className="w-full text-left text-red-600 mt-3 pt-2 border-t font-medium hover:bg-red-50 transition cursor-pointer"
            >
              Log out
            </button>
          ) : (
            <button
              onClick={() => handleMobileLinkClick("/login")}
              className="w-full bg-teal-600 text-white mt-3 px-3 py-2 rounded-md font-medium hover:bg-emerald-600 transition cursor-pointer"
            >
              Login / Signup
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;