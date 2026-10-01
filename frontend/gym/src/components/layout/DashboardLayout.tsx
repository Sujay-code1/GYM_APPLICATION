import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import { Outlet } from "react-router-dom";
import { logout, getCurrentUser } from "../../services/authService";
import { setUser } from "../../redux/authSlice";
import { useTheme } from "../../hooks/useTheme";

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isCheckingUser, setIsCheckingUser] = useState(true);
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  // Load current user on mount
  useEffect(() => {
    let isActive = true;
    const loadUser = async () => {
      try {
        const userData = await getCurrentUser();
        if (!isActive) return;
        dispatch(setUser(userData));
        if (!userData.setupComplete) navigate('/setup', { replace: true });
      } catch (error) {
        console.error('Failed to load user:', error);
        if (isActive && !localStorage.getItem('accessToken')) navigate('/login', { replace: true });
      } finally {
        if (isActive) setIsCheckingUser(false);
      }
    };
    loadUser();
    return () => { isActive = false; };
  }, [dispatch, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      // Still redirect even if logout call fails
      localStorage.removeItem('accessToken');
      navigate('/');
    }
  };

  if (isCheckingUser) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-gray-600">Loading your workspace...</div>;
  }

  return (
    <div>
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
        />

        {/* Main content full width */}
        <div className={`flex-1 flex flex-col min-h-screen ${isDark ? 'bg-gray-950' : 'bg-white'} transition-colors`}>
          <DashboardHeader
            gymName={user?.gymName || "Fitness Club"}
            userEmail={user?.email || "admin@gym.com"}
          />

          {/* Page Content */}
          <div className="flex-1 p-6 overflow-auto">
            <Outlet />  {/* 👈 required for /members /dashboard /trainer etc */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
