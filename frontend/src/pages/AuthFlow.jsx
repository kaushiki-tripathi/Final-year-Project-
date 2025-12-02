import React, { useState, useEffect } from "react";
import {
  FaMobileAlt,
  FaEnvelope,
  FaLock,
  FaUserCircle,
  FaKey,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import {
  sendPassengerOtp,
  verifyPassengerOtp,
  registerPassenger,
  // --- 1. IMPORT THE NEW FUNCTIONS ---
  adminLogin,
  setAccessToken, // This is the function that saves to 'accessToken'
} from "../api/apiService"; 

// (AuthSegmentedControl component is unchanged)
const AuthSegmentedControl = ({ view, setView }) => {
  const activeClass = "bg-white text-teal-700 shadow-md";
  const inactiveClass = "bg-transparent text-gray-500 hover:text-gray-800";
  return (
    <div className="flex w-full bg-gray-100 rounded-lg p-1 mb-8">
      <button
        className={`flex-1 py-2 text-lg font-bold rounded-lg transition-colors ${
          view === "login" ? activeClass : inactiveClass
        }`}
        onClick={() => setView("login")}
      >
        Login
      </button>
      <button
        className={`flex-1 py-2 text-lg font-bold rounded-lg transition-colors ${
          view === "register" ? activeClass : inactiveClass
        }`}
        onClick={() => setView("register")}
      >
        Register
      </button>
    </div>
  );
};

const AuthFlow = ({ defaultView = "login" }) => {
  // (State declarations are unchanged)
  const [view, setView] = useState(defaultView);
  const [passengerStep, setPassengerStep] = useState("enterMobile");
  const [formData, setFormData] = useState({
    name: "",
    mobileNumber: "",
    otp: "",
    adminEmail: "",
    adminPassword: "",
  });
  const [mobileStatus, setMobileStatus] = useState("none");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // (useEffect and handleChange are unchanged)
  useEffect(() => {
    // Set the view based on the URL ('/login' or '/register')
    setView(defaultView);

    const token = sessionStorage.getItem("accessToken");
    const userStorage = sessionStorage.getItem("user");

    // 1. Check if we are ALREADY logged in
    if (token && userStorage) {
      try {
        const user = JSON.parse(userStorage);
        // 2. If so, redirect to the correct dashboard
        if (user.role === "Admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      } catch (e) {
        // 3. If data is bad, clear it and stay on login page
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("user");
      }
    } else {
      // 4. If we are NOT logged in, THEN clear any leftover tokens
      // to ensure a clean login attempt.
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("user");
      console.log("Tokens cleared on AuthFlow mount for clean login attempt.");
    }
  }, [navigate, defaultView]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobileNumber") {
      const digits = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: digits }));
      if (digits.length === 10) {
        setMobileStatus("valid");
      } else if (digits === "") {
        setMobileStatus("none");
      } else {
        setMobileStatus("invalid");
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // (handleRegisterSubmit and handleLoginSendOtp are unchanged)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (mobileStatus !== "valid") {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await registerPassenger({
        name: formData.name,
        mobileNumber: formData.mobileNumber,
      });
      console.log("Registration successful:", response.data);
      alert("Registration successful! Now send OTP to login.");
      setView("login");
      setPassengerStep("enterMobile");
      setFormData((prev) => ({ ...prev, otp: "" }));
    } catch (error) {
      console.error("Registration failed:", error.response?.data?.message || error.message || error);
      alert(error.response?.data?.message || "Registration failed. Please check your network or contact support.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleLoginSendOtp = async (e) => {
    e.preventDefault();
    if (mobileStatus !== "valid") {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    setIsSubmitting(true);
    try {
      const passengerData = {
        name: formData.name,
        mobileNumber: formData.mobileNumber,
      };
      const response = await sendPassengerOtp(passengerData);
      console.log(response.data?.message || "OTP sent");
      setPassengerStep("enterOtp");
    } catch (error) {
      console.error("Failed to send OTP:", error);
      const message = error.response?.data?.message || error.message || "An error occurred. Please try again.";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- 2. FIXES FOR PASSENGER LOGIN (handleOtpSubmit) ---
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const otpData = {
        mobileNumber: formData.mobileNumber,
        otp: formData.otp,
      };
      const response = await verifyPassengerOtp(otpData);

      // --- FIX: Destructure 'accessToken' ---
      const { accessToken, user } = response.data;

      // --- FIX: Use setAccessToken ---
      setAccessToken(accessToken); 
      sessionStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("authChange")); 
      alert("Login Successful! Welcome, " + user.name);
      navigate("/"); 

    } catch (error) {
      console.error("Failed to verify OTP:", error);
      const message = error.response?.data?.message || "Invalid or expired OTP.";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- 3. FIXES FOR ADMIN LOGIN (handleAdminSubmit) ---
  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const loginData = {
        adminEmail: formData.adminEmail,
        adminPassword: formData.adminPassword,
      };
      
      const response = await adminLogin(loginData);

      // --- FIX: Destructure 'accessToken' ---
      const { accessToken, user } = response.data;

      // --- FIX: Use setAccessToken ---
      setAccessToken(accessToken); 
      sessionStorage.setItem("user", JSON.stringify(user));
      
      alert("Admin Login Successful! Welcome, " + user.name);
      
      // --- FIX: Force a reload to the /admin page ---
      window.location.href = "/admin"; 

    } catch (error) {
      console.error("Admin login failed:", error);
      const message =
        error.response?.data?.message || "Invalid email or password.";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // (toggleRoleView is unchanged)
  const toggleRoleView = () => {
    setView((prevView) => (prevView === "admin" ? "login" : "admin"));
    setFormData({
      name: "",
      mobileNumber: "",
      otp: "",
      adminEmail: "",
      adminPassword: "",
    });
    setPassengerStep("enterMobile");
    setMobileStatus("none");
  };

  // (The entire return JSX is unchanged)
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-2xl rounded-2xl p-8">
          {/* ... (All your form JSX is unchanged and correct) ... */}
           {view !== "admin" && (
            <AuthSegmentedControl view={view} setView={setView} />
          )}
          {view === "register" && (
            <div>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">
                  Passenger Registration
                </h1>
                <p className="text-gray-500 mt-2">
                  Create your account for secure, immediate assistance.
                </p>
              </div>
              <form onSubmit={handleRegisterSubmit} className="mt-8 space-y-6">
                <div className="relative">
                  <FaUserCircle className="absolute top-3.5 left-4 text-gray-400" />
                  <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                </div>
                <div className="relative">
                  <FaMobileAlt className="absolute top-3.5 left-4 text-gray-400" />
                  <input type="tel" name="mobileNumber" placeholder="10-Digit Mobile Number" value={formData.mobileNumber} onChange={handleChange} required maxLength={10} className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                  <div className="absolute top-3.5 right-4">
                    {mobileStatus === "valid" && (<FaCheckCircle className="text-green-500" />)}
                    {mobileStatus === "invalid" && (<FaTimesCircle className="text-red-500" />)}
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition text-lg font-bold shadow-lg transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100 cursor-pointer">
                  {isSubmitting ? "Registering..." : "Register Account"}
                </button>
              </form>
            </div>
          )}
          {view === "login" && (
            <div>
              {passengerStep === "enterMobile" ? (
                <>
                  <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                      Passenger Login
                    </h1>
                    <p className="text-gray-500 mt-2">
                      Enter your details to receive a secure OTP.
                    </p>
                  </div>
                  <form onSubmit={handleLoginSendOtp} className="mt-8 space-y-6">
                    <div className="relative">
                      <FaUserCircle className="absolute top-3.5 left-4 text-gray-400" />
                      <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                    </div>
                    <div className="relative">
                      <FaMobileAlt className="absolute top-3.5 left-4 text-gray-400" />
                      <input type="tel" name="mobileNumber" placeholder="10-Digit Mobile Number" value={formData.mobileNumber} onChange={handleChange} required maxLength={10} className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                      <div className="absolute top-3.5 right-4">
                        {mobileStatus === "valid" && (<FaCheckCircle className="text-green-500" />)}
                        {mobileStatus === "invalid" && (<FaTimesCircle className="text-red-500" />)}
                      </div>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition text-lg font-bold shadow-lg transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100 cursor-pointer">
                      {isSubmitting ? "Sending..." : "Send OTP"}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">
                      Verify OTP
                    </h2>
                    <p className="text-gray-500 mt-2">
                      An OTP has been sent to your console, {formData.mobileNumber}.
                    </p>
                  </div>
                  <form onSubmit={handleOtpSubmit} className="mt-8 space-y-6">
                    <div className="relative">
                      <FaKey className="absolute top-3.5 left-4 text-gray-400" />
                      <input type="text" name="otp" placeholder="6-Digit OTP" value={formData.otp} onChange={handleChange} required maxLength={6} className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                    </div>
                    <button type="submit" disabled={isSubmitting} className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition text-lg font-bold shadow-lg transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100 cursor-pointer">
                      {isSubmitting ? "Verifying..." : "Login"}
                    </button>
                  </form>
                  <button onClick={() => setPassengerStep("enterMobile")} className="text-center text-sm text-gray-600 mt-4 w-full hover:underline">
                    Go Back
                  </button>
                </>
              )}
            </div>
          )}
          {view === "admin" && (
            <div>
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Admin Login</h1>
                <p className="text-gray-500 mt-2">Enter your authority credentials.</p>
              </div>
              <form onSubmit={handleAdminSubmit} className="mt-8 space-y-6">
                <div className="relative">
                  <FaEnvelope className="absolute top-3.5 left-4 text-gray-400" />
                  <input type="email" name="adminEmail" placeholder="Admin Email" value={formData.adminEmail} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                </div>
                <div className="relative">
                  <FaLock className="absolute top-3.5 left-4 text-gray-400" />
                  <input type="password" name="adminPassword" placeholder="Password" value={formData.adminPassword} onChange={handleChange} required className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition"/>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition text-lg font-bold shadow-lg transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100 cursor-pointer">
                  {isSubmitting ? "Logging in..." : "Login"}
                </button>
              </form>
            </div>
          )}
          <p className="text-center text-gray-600 mt-8">
            {view === "admin" ? "Not an Admin?" : "Are you an Admin?"}
            <button
              onClick={toggleRoleView}
              className="text-teal-600 font-semibold hover:underline ml-2 cursor-pointer"
            >
              {view === "admin" ? "Passenger Login" : "Login Here"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthFlow;