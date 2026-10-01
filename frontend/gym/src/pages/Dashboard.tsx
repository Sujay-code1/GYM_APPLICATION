import React from "react";

function Dashboard() {
  return (
    <div className="p-8 min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Overview and quick stats for your gym</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm text-sm font-medium hover:bg-gray-50">Export</button>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:scale-105 transform transition">Create</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="p-4 rounded-lg shadow-sm bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <div className="text-sm font-semibold text-gray-500 dark:text-gray-300">Total Members</div>
          <div className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">1,248</div>
          <div className="text-xs text-green-600 mt-2">+4.5% this month</div>
        </div>

        <div className="p-4 rounded-lg shadow-sm bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <div className="text-sm font-semibold text-gray-500 dark:text-gray-300">Active Plans</div>
          <div className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">734</div>
          <div className="text-xs text-green-600 mt-2">+1.2% week</div>
        </div>

        <div className="p-4 rounded-lg shadow-sm bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <div className="text-sm font-semibold text-gray-500 dark:text-gray-300">Revenue (M)</div>
          <div className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">$24.6k</div>
          <div className="text-xs text-red-600 mt-2">-2.3% month</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main chart area */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Activity Overview</h2>
            <div className="text-sm text-gray-500 dark:text-gray-300">Last 30 days</div>
          </div>

          <div className="w-full h-56 bg-gradient-to-r from-indigo-50 to-teal-50 dark:from-gray-800 dark:to-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-gray-400 dark:text-gray-500">[Chart placeholder]</div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-800">
              <div className="text-xs text-gray-500 dark:text-gray-300">New Signups</div>
              <div className="text-xl font-bold text-gray-900 dark:text-white mt-1">124</div>
            </div>
            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-800">
              <div className="text-xs text-gray-500 dark:text-gray-300">Check-ins</div>
              <div className="text-xl font-bold text-gray-900 dark:text-white mt-1">3,412</div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow flex flex-col gap-4">
          <div>
            <h3 className="text-md font-semibold text-gray-900 dark:text-white">Quick Actions</h3>
            <p className="text-xs text-gray-500 dark:text-gray-300">Common tasks</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button className="w-full text-left px-4 py-3 bg-indigo-50 dark:bg-indigo-700/20 rounded-lg">Create new plan</button>
            <button className="w-full text-left px-4 py-3 bg-teal-50 dark:bg-teal-700/20 rounded-lg">Schedule class</button>
            <button className="w-full text-left px-4 py-3 bg-yellow-50 dark:bg-yellow-700/20 rounded-lg">Send announcement</button>
          </div>

          <div className="pt-4">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Members</h4>
            <ul className="mt-2 space-y-2">
              <li className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-700/30 flex items-center justify-center text-indigo-600">A</div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">Alex Morgan</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Monthly • Joined 2d ago</div>
                  </div>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-300">Active</div>
              </li>

              <li className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-700/30 flex items-center justify-center text-indigo-600">J</div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">Jill Turner</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Quarterly • Joined 5d ago</div>
                  </div>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-300">Active</div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Table: Recent payments (dummy) */}
      <div className="mt-6 p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Payments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left table-auto">
            <thead>
              <tr className="text-sm text-gray-500 dark:text-gray-300">
                <th className="px-4 py-2">Member</th>
                <th className="px-4 py-2">Plan</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Alex Morgan</td>
                <td className="px-4 py-3">Monthly</td>
                <td className="px-4 py-3">$29</td>
                <td className="px-4 py-3 text-green-600">Completed</td>
                <td className="px-4 py-3">2025-12-12</td>
              </tr>
              <tr className="border-t border-gray-100 dark:border-gray-800">
                <td className="px-4 py-3">Jill Turner</td>
                <td className="px-4 py-3">Quarterly</td>
                <td className="px-4 py-3">$79</td>
                <td className="px-4 py-3 text-green-600">Completed</td>
                <td className="px-4 py-3">2025-12-10</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
