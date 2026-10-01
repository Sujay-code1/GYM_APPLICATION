import React from "react";
import { useTheme } from "../../hooks/useTheme";

export default function TrainersOverview({ trainers = [] }) {
  const { isDark } = useTheme();

  if (trainers.length === 0) {
    return null;
  }

  const avgRating = (trainers.reduce((s, t) => s + t.rating, 0) / trainers.length).toFixed(1);
  const totalClients = trainers.reduce((s, t) => s + t.activeClients, 0);
  const totalDaysWorked = trainers.reduce((s, t) => s + (Number(t.daysWorked) || 0), 0);
  const totalOffDays = trainers.reduce((s, t) => s + (Number(t.offDays) || 0), 0);
  const recentReviews = trainers.flatMap(t => t.reviews).slice(0, 5);

  const statCard = (icon, label, value, bgGradient, textColor) => (
    <div className={`rounded-xl p-5 shadow-md border transition-all hover:shadow-lg ${
      isDark 
        ? `${bgGradient} border-gray-700` 
        : `${bgGradient} border-gray-200`
    }`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wide ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            {label}
          </p>
          <p className={`text-3xl font-black mt-2 ${textColor}`}>
            {value}
          </p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );

  return (
    <aside className="space-y-6">
      {/* Stats Grid */}
      <div className="space-y-4">
        {statCard("👥", "Total Trainers", trainers.length, 
          isDark ? 'bg-gradient-to-br from-blue-900/30 to-blue-800/20' : 'bg-gradient-to-br from-blue-50 to-blue-100',
          isDark ? 'text-blue-400' : 'text-blue-700'
        )}

        {statCard("⭐", "Avg Rating", avgRating, 
          isDark ? 'bg-gradient-to-br from-yellow-900/30 to-yellow-800/20' : 'bg-gradient-to-br from-yellow-50 to-yellow-100',
          isDark ? 'text-yellow-400' : 'text-yellow-600'
        )}

        {statCard("👨‍💼", "Active Clients", totalClients, 
          isDark ? 'bg-gradient-to-br from-green-900/30 to-green-800/20' : 'bg-gradient-to-br from-green-50 to-green-100',
          isDark ? 'text-green-400' : 'text-green-700'
        )}

        {statCard("💼", "Days Worked", totalDaysWorked, 
          isDark ? 'bg-gradient-to-br from-indigo-900/30 to-indigo-800/20' : 'bg-gradient-to-br from-indigo-50 to-indigo-100',
          isDark ? 'text-indigo-400' : 'text-indigo-700'
        )}

        {statCard("🏖️", "Off Days", totalOffDays, 
          isDark ? 'bg-gradient-to-br from-rose-900/30 to-rose-800/20' : 'bg-gradient-to-br from-rose-50 to-rose-100',
          isDark ? 'text-rose-400' : 'text-rose-700'
        )}
      </div>

      {/* Recent Reviews Section */}
      {recentReviews.length > 0 && (
        <div className={`rounded-xl p-6 border shadow-md ${
          isDark 
            ? 'bg-gray-900/50 border-gray-700' 
            : 'bg-white border-gray-200'
        }`}>
          <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            💬 Recent Reviews
          </h3>
          
          <div className="space-y-3">
            {recentReviews.map((review, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-lg border transition-all hover:shadow-sm ${
                  isDark 
                    ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-800' 
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {review.author.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>
                      {review.author}
                    </p>
                    <p className={`text-xs mt-1 ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {review.text}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats Footer */}
      <div className={`rounded-xl p-4 border ${
        isDark 
          ? 'bg-gray-800/30 border-gray-700' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <p className={`text-xs uppercase font-bold tracking-wider ${
          isDark ? 'text-gray-400' : 'text-gray-600'
        }`}>
          📊 Insights
        </p>
        <div className={`mt-3 space-y-2 text-sm ${
          isDark ? 'text-gray-300' : 'text-gray-700'
        }`}>
          <p>• Avg clients per trainer: <span className="font-bold">{(totalClients / trainers.length).toFixed(1)}</span></p>
          <p>• Work/Off ratio: <span className="font-bold">{(totalDaysWorked / (totalDaysWorked + totalOffDays) * 100).toFixed(0)}%</span></p>
        </div>
      </div>
    </aside>
  );
}
