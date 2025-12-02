import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaChevronDown, FaSignOutAlt, FaUser, FaCog, FaPalette } from "react-icons/fa";
import { logout } from "../api/apiService";

const AuthStatus = () => {
  const [userName, setUserName] = useState(null);
  const [userMobile, setUserMobile] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const location = useLocation();

  const checkAuthStatus = () => {
    // --- THIS IS THE FIX ---
    const token = sessionStorage.getItem("accessToken");
    const userStorage = sessionStorage.getItem("user");
    // -----------------------

    if (token && userStorage) {
      try {
        const user = JSON.parse(userStorage);
        setUserName(user.name ? user.name.split(" ")[0] : "User");
        setUserMobile(user.mobileNumber);
      } catch (e) {
        console.error("Error parsing user data:", e);
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("user");
        setUserName(null);
        setUserMobile(null);
      }
    } else {
      setUserName(null);
      setUserMobile(null);
    }
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    try {
      await logout(); // Calls apiService, which clears sessionStorage
    } catch (error) {
      console.error("Logout failed:", error);
    }

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUserName(null);
    setUserMobile(null);

    window.dispatchEvent(new Event("authChange"));

    alert("Logged out successfully.");
    navigate("/login");
  };

  const handleNavigation = (path) => {
        setIsDropdownOpen(false);
        // We use alert for pages we haven't built yet
        if (path === '/profile') {
            alert("Navigating to Account Settings/Profile (Future Page)");
        } else if (path === '/theme') {
            alert("Toggling Theme Preference (Future Feature)");
        } else {
            navigate(path);
        }
    };


  useEffect(() => {
    checkAuthStatus();
    window.addEventListener("authChange", checkAuthStatus);

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("authChange", checkAuthStatus);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [location.pathname]);

  // (The rest of your JSX is unchanged)
  if (userName) {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          className="flex items-center space-x-2 py-1.5 px-3 rounded-full bg-teal-600 hover:bg-teal-700 transition focus:outline-none shadow-md"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <div className="h-7 w-7 rounded-full bg-white flex items-center justify-center text-teal-600 font-bold text-sm">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="text-white text-md font-semibold hidden md:inline">
            {userName}
          </span>
          <FaChevronDown
            className={`text-white text-xs transition-transform ${
              isDropdownOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl z-50 overflow-hidden border border-gray-200">
            <div className="p-4 flex items-center space-x-3 border-b border-gray-100 bg-gray-50">
              <FaUser className="text-teal-600 text-3xl" />
              <div>
                <p className="text-sm font-bold text-gray-800">{userName}</p>
                <button
                  onClick={() => handleNavigation("/profile")}
                  className="w-full text-left flex items-center space-x-3 p-2 rounded-md text-gray-700 hover:bg-teal-50 hover:text-teal-700 transition"
                >
                  <FaCog className="text-lg text-gray-500" />
                  <span className="font-medium">Profile</span>
                </button>
                <button
                  onClick={() => handleNavigation("/theme")}
                  className="w-full text-left flex items-center space-x-3 p-2 rounded-md text-gray-700 hover:bg-teal-50 hover:text-teal-700 transition"
                >
                  <FaPalette className="text-lg text-gray-500" />
                  <span className="font-medium">Change theme</span>
                </button>
                <div className="border-t border-gray-100 pt-1"></div>

                
              </div>
            </div>
            <div className="p-2">
              <button
                onClick={handleLogout}
                className="w-full text-left flex items-center space-x-3 p-2 rounded-md text-gray-700 hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
              >
                <FaSignOutAlt className="text-lg" />
                <span className="font-medium">Log out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  } else {
    // Logged-Out Link
    return (
      <Link
        to={location.pathname.includes("/register") ? "/register" : "/login"}
        className="flex items-center space-x-2 py-1.5 px-3 rounded-full bg-white hover:bg-gray-100 transition focus:outline-none shadow-md"
      >
        <div className="h-7 w-7 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-sm">
          <FaUser className="h-4 w-4" />
        </div>
        <span className="text-teal-700 text-md font-semibold">
          {location.pathname.includes("/register") ? "Register" : "Login"}
        </span>
      </Link>
    );
  }
};

export default AuthStatus;
