import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  MdDashboard,
  MdFitnessCenter,
  MdGroups,
  MdPayments,
  MdBarChart,
  MdSupportAgent,
  MdSettings,
  MdCalendarMonth,
  MdLogout,
} from "react-icons/md";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { useTheme } from "../../hooks/useTheme";

function Sidebar({ isOpen, toggleSidebar, onLogout }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isDark } = useTheme();

  const menu = [
    { icon: <MdDashboard />, label: "Dashboard", path: "/dashboard" },
    { icon: <MdGroups />, label: "Members", path: "/members" },
    { icon: <MdFitnessCenter />, label: "Trainer", path: "/trainers" },
    { icon: <MdCalendarMonth />, label: "Classes / Sessions", path: "/classes" },
    { icon: <MdPayments />, label: "Payments", path: "/payments" },
    { icon: <MdBarChart />, label: "Reports", path: "/reports" },
    { icon: <MdSupportAgent />, label: "Customer Care", path: "/support" },
    { icon: <MdSettings />, label: "Settings", path: "/settings" },
  ];

  return (
    <aside
      className={`h-screen p-4 flex flex-col border-r shadow-xl relative transition-all duration-300
      ${isDark ? "bg-gray-900 border-gray-700 text-gray-200"
              : "bg-white border-gray-200 text-gray-800"}
      ${isOpen ? "w-64" : "w-20"}`}
    >
      {/* Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-5 z-20 p-1 bg-indigo-600 text-white rounded-full shadow-md hover:scale-110 transition cursor-pointer"
      >
        {isOpen ? <IoIosArrowBack size={22} /> : <IoIosArrowForward size={22} />}
      </button>

      {/* Menu */}
      <nav className="flex flex-col gap-2 mt-10 flex-1">
        {menu.map((item, idx) => (
          <div key={idx} className="relative group">
            <button
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-4 p-3 rounded-lg text-[17px] font-medium transition-all w-full
                hover:bg-indigo-600 hover:text-white cursor-pointer
                ${pathname === item.path ? "bg-indigo-600 text-white shadow-md" : ""}`}
            >
              <span className="text-[22px]">{item.icon}</span>
              {isOpen && <span className="whitespace-nowrap">{item.label}</span>}
            </button>

            {!isOpen && (
              <span
                className={`absolute left-16 top-2 pointer-events-none opacity-0 group-hover:opacity-100 
                group-hover:translate-x-2 transition-all ${isDark ? 'bg-gray-700' : 'bg-gray-800'} text-white text-sm py-1 px-3 rounded-md shadow-lg z-10`}
              >
                {item.label}
              </span>
            )}
          </div>
        ))}
      </nav>

      {/* Logout button at bottom */}
      <div className={`mt-auto pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-300'}`}>
        <button
          onClick={onLogout}
          className={`flex items-center gap-4 p-3 rounded-lg text-[17px] font-medium transition-all w-full
            hover:bg-red-600 hover:text-white text-red-600`}
          title="Logout from admin panel"
        >
          <span className="text-[22px]"><MdLogout /></span>
          {isOpen && <span className="whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
