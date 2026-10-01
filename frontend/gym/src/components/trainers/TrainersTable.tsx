import React, { useState } from "react";
import { useTheme } from "../../hooks/useTheme";

export default function TrainersTable({ trainers = [], onView, onEdit, onDelete }) {
  const { isDark } = useTheme();
  const [openMenu, setOpenMenu] = useState(null);

  return (
    <div className="overflow-hidden">
      <table className="min-w-full">
        <thead>
          <tr className={`${isDark ? 'bg-indigo-900/30' : 'bg-indigo-50'} border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Name</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Email</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Mobile</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Exp.</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">⭐ Rating</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Salary</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Clients</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Days W/Off</th>
            <th className="px-6 py-4 text-center text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {trainers.map((t) => (
            <tr key={t.id} className={`hover:${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} transition-colors`}>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div className="font-semibold text-gray-900 dark:text-white">{t.name}</div>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{t.email}</td>
              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{t.mobile}</td>
              <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{t.experience}</td>
              <td className="px-6 py-4"><span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-sm font-semibold">{t.rating}</span></td>
              <td className="px-6 py-4 text-sm text-gray-900 dark:text-white font-medium">{t.salary}</td>
              <td className="px-6 py-4"><span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-semibold">{t.activeClients}</span></td>
              <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                <span className="font-semibold">{t.daysWorked ?? 0}</span>
                <span className="text-xs text-gray-500 dark:text-gray-500"> / {t.offDays ?? 0}</span>
              </td>
              <td className="px-6 py-4">
                <div className="relative flex items-center justify-center">
                  <button
                    onClick={() => setOpenMenu(openMenu === t.id ? null : t.id)}
                    className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all flex items-center gap-2 ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    }`}
                  >
                    ⋯ More
                  </button>

                  {/* Dropdown Menu */}
                  {openMenu === t.id && (
                    <div className={`absolute top-12 right-0 w-48 rounded-lg shadow-xl border z-10 ${
                      isDark
                        ? 'bg-gray-800 border-gray-700'
                        : 'bg-white border-gray-200'
                    }`}>
                      <button
                        onClick={() => {
                          onView && onView(t);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-blue-600/20 dark:hover:bg-blue-900/30 transition-colors first:rounded-t-lg ${
                          isDark ? 'text-blue-400' : 'text-blue-700'
                        } font-semibold text-sm border-b border-gray-200 dark:border-gray-700`}
                      >
                        <span className="text-lg">👁️</span>
                        View Details
                      </button>

                      <button
                        onClick={() => {
                          onEdit && onEdit(t);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-amber-600/20 dark:hover:bg-amber-900/30 transition-colors ${
                          isDark ? 'text-amber-400' : 'text-amber-700'
                        } font-semibold text-sm border-b border-gray-200 dark:border-gray-700`}
                      >
                        <span className="text-lg">✏️</span>
                        Edit Profile
                      </button>

                      <button
                        onClick={() => {
                          onDelete && onDelete(t.id);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-red-600/20 dark:hover:bg-red-900/30 transition-colors last:rounded-b-lg ${
                          isDark ? 'text-red-400' : 'text-red-700'
                        } font-semibold text-sm`}
                      >
                        <span className="text-lg">🗑️</span>
                        Delete Trainer
                      </button>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {trainers.length === 0 && (
            <tr>
              <td colSpan={9} className="px-6 py-12 text-center">
                <div className="text-gray-500 dark:text-gray-400 text-lg">
                  📋 No trainers found. Create your first trainer!
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
