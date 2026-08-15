import { useState, useEffect } from "react";
import "@/App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
  useNavigate,
} from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  TrendUp,
  Receipt,
  PiggyBank,
  User,
  SignOut,
  Target,
} from "@phosphor-icons/react";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Portfolio from "./pages/Portfolio";
import Finance from "./pages/Finance";
import Budgets from "./pages/Budgets";
import ForgotPassword from "./pages/ForgotPassword";
import Auth from "./pages/Auth";
import Profile from "./pages/profile";
import { Toaster } from "sonner";
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Set up axios interceptor to add auth token
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  // console.log("TOKEN:", token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const NavBar = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: "/", label: "Dashboard", icon: Wallet },
    { path: "/expenses", label: "Expenses", icon: Receipt },
    // { path: "/portfolio", label: "Portfolio", icon: TrendUp },
    { path: "/finance", label: "Finance", icon: TrendUp },
    { path: "/budgets", label: "Budgets", icon: Target },
  ];

  return (
    <nav className="glassmorphism sticky top-0 z-50 border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2B5A41] flex items-center justify-center">
              <PiggyBank size={24} weight="bold" className="text-white" />
            </div>
            <h1 className="text-xl font-semibold text-[#1A1D1A] font-['Work_Sans']">
              Smart Expense Tracker
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path}>
                    <button
                      data-testid={`nav-${item.label.toLowerCase()}`}
                      className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-200 ${
                        isActive
                          ? "bg-[#2B5A41] text-white"
                          : "text-[#5C665D] hover:bg-[#E8ECE9]"
                      }`}
                    >
                      <Icon size={20} weight={isActive ? "fill" : "regular"} />
                      <span className="hidden sm:inline font-medium">
                        {item.label}
                      </span>
                    </button>
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center gap-3 pl-4 border-l border-[#E8EAE6]">
              <button onClick={() => navigate("/profile")}>{user?.name}</button>
              <button
                onClick={onLogout}
                data-testid="logout-button"
                className="p-2 rounded-lg text-[#5C665D] hover:bg-[#E8ECE9] transition-all"
                title="Logout"
              >
                <SignOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

function AppContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F6]">
        <div className="text-[#5C665D]">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={3000} />

      {!user ? (
        <Routes>
          <Route path="/" element={<Auth onLogin={handleLogin} />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      ) : (
        <div className="App">
          <NavBar user={user} onLogout={handleLogout} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/expenses" element={<Expenses />} />
                {/* <Route path="/portfolio" element={<Portfolio />} /> */}
                <Route path="/finance" element={<Finance />} />
                <Route path="/budgets" element={<Budgets />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/" replace />} />
                {/* <Route path="/forgot-password" element={<ForgotPassword />} /> */}
              </Routes>
            </AnimatePresence>
          </div>
        </div>
      )}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
