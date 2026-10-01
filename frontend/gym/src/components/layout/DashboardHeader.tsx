import React from "react";
import { Sun, Moon, Bell } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

const DashboardHeader = ({ gymName, userEmail }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header
      className={`flex justify-between items-center px-6 py-4 shadow-md border-b w-[100%]
      ${isDark ? "bg-gray-900 text-gray-100 border-gray-700" : "bg-gradient-to-r from-white to-gray-50 text-gray-900 border-gray-200"}
      transition`}
    >
      {/* LEFT SIDE — LOGO + GYM NAME */}
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-10 h-10 text-lg font-bold text-white rounded-md shadow-md bg-gradient-to-br from-indigo-600 to-teal-500">
          GF
        </div>
        <div>
          <div className="text-xl font-bold tracking-wide">
            {gymName || 'GymAdmin'}
          </div>
          <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Admin Dashboard</div>
        </div>
      </div>

      {/* RIGHT SIDE — USER INFO + ACTIONS */}
      <div className="flex items-center gap-6">
        {/* User info */}
        <div className="text-right hidden md:block">
          <div className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{userEmail || 'admin@gym.com'}</div>
          <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Administrator</div>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className={`p-2 transition rounded-full ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <Bell
          size={22}
          className={`transition duration-200 cursor-pointer ${isDark ? 'hover:text-indigo-400' : 'hover:text-indigo-600'}`}
        />
      </div>
    </header>
  );
};

export default DashboardHeader;
