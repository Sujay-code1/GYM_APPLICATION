import React, { useState } from "react";
import TrainersTable from "../components/trainers/TrainersTable";
import AddTrainerForm from "../components/trainers/AddTrainerForm";
import TrainersOverview from "../components/trainers/TrainersOverview";
import { useTheme } from "../hooks/useTheme";

const sampleTrainers = [
  {
    id: 1,
    name: "Alex Morgan",
    email: "alex@example.com",
    mobile: "+1 555-1234",
    experience: "5 years",
    certified: true,
    certification: "NASM",
    salary: "$3200",
    activeClients: 34,
    joinDate: "2024-09-12",
    rating: 4.7,
    daysWorked: 220,
    offDays: 10,
    reviews: [
      { id: 1, author: "Sam", text: "Great trainer, very motivating." },
      { id: 2, author: "Kim", text: "Helped me reach my goals." },
    ],
    services: ["Personal Training", "Nutrition"],
  },
  {
    id: 2,
    name: "Jill Turner",
    email: "jill@example.com",
    mobile: "+1 555-9876",
    experience: "3 years",
    certified: false,
    certification: "",
    salary: "$2800",
    activeClients: 18,
    joinDate: "2025-02-03",
    rating: 4.4,
    daysWorked: 140,
    offDays: 8,
    reviews: [{ id: 3, author: "Rob", text: "Very attentive." }],
    services: ["Group Classes"],
  },
];

export default function Trainers() {
  const [trainers, setTrainers] = useState(sampleTrainers);
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const { isDark } = useTheme();

  function handleView(trainer) {
    alert(`View trainer: ${trainer.name}\nEmail: ${trainer.email}\nRating: ${trainer.rating}`);
  }

  function handleEdit(trainer) {
    alert(`Open edit for ${trainer.name} (not implemented)`);
  }

  function handleDelete(trainerId) {
    if (!confirm("Delete this trainer?")) return;
    setTrainers((prev) => prev.filter((t) => t.id !== trainerId));
  }

  function handleAdd(newTrainer) {
    setTrainers((prev) => [newTrainer, ...prev]);
    setShowAdd(false);
  }

  const filtered = trainers.filter(t => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) || (t.mobile || "").toLowerCase().includes(q);
  });

  const totalDaysWorked = trainers.reduce((s,t)=>s + (Number(t.daysWorked)||0),0);
  const totalOffDays = trainers.reduce((s,t)=>s + (Number(t.offDays)||0),0);

  return (
    <div className={`min-h-screen p-8 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Trainers</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your fitness trainers, track performance and client reviews</p>
      </div>

      {/* Top Bar: Search + Add Button */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
        <div className="flex-1">
          <input
            placeholder="🔍 Search by name, email or phone..."
            value={query}
            onChange={e=>setQuery(e.target.value)}
            className={`w-full px-4 py-3 rounded-lg border transition-all ${
              isDark 
                ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500' 
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
          />
        </div>
        <button 
          onClick={()=>setShowAdd(v=>!v)} 
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            showAdd 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {showAdd? '✕ Close' : '+ Add Trainer'}
        </button>
      </div>

      {/* Add Form Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-2xl rounded-2xl shadow-2xl border ${
            isDark 
              ? 'bg-gray-900 border-gray-800' 
              : 'bg-white border-gray-200'
          } animate-fadeIn`}>
            {/* Modal Header */}
            <div className={`flex items-center justify-between p-6 border-b ${
              isDark ? 'border-gray-800' : 'border-gray-200'
            }`}>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🎯 Add New Trainer</h2>
              <button 
                onClick={() => setShowAdd(false)}
                className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <AddTrainerForm onAdd={handleAdd} onCancel={() => setShowAdd(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="space-y-8">
        {/* Stats Cards at Top */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Trainers */}
          <div className={`rounded-xl p-6 shadow-md border ${
            isDark 
              ? 'bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-700/30' 
              : 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'
          } hover:shadow-lg transition-all`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>Total Trainers</p>
                <p className={`text-4xl font-black mt-2 ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>{trainers.length}</p>
              </div>
              <span className="text-3xl">👥</span>
            </div>
          </div>

          {/* Avg Rating */}
          <div className={`rounded-xl p-6 shadow-md border ${
            isDark 
              ? 'bg-gradient-to-br from-yellow-900/30 to-yellow-800/20 border-yellow-700/30' 
              : 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200'
          } hover:shadow-lg transition-all`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-yellow-300' : 'text-yellow-700'}`}>Avg Rating</p>
                <p className={`text-4xl font-black mt-2 ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>{(trainers.reduce((s,t)=>s+t.rating,0)/trainers.length).toFixed(1)}</p>
              </div>
              <span className="text-3xl">⭐</span>
            </div>
          </div>

          {/* Active Clients */}
          <div className={`rounded-xl p-6 shadow-md border ${
            isDark 
              ? 'bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-700/30' 
              : 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
          } hover:shadow-lg transition-all`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-green-300' : 'text-green-700'}`}>Active Clients</p>
                <p className={`text-4xl font-black mt-2 ${isDark ? 'text-green-400' : 'text-green-700'}`}>{trainers.reduce((s,t)=>s+t.activeClients,0)}</p>
              </div>
              <span className="text-3xl">👨‍💼</span>
            </div>
          </div>

          {/* Days Worked */}
          <div className={`rounded-xl p-6 shadow-md border ${
            isDark 
              ? 'bg-gradient-to-br from-indigo-900/30 to-indigo-800/20 border-indigo-700/30' 
              : 'bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200'
          } hover:shadow-lg transition-all`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>Days Worked</p>
                <p className={`text-4xl font-black mt-2 ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`}>{totalDaysWorked}</p>
              </div>
              <span className="text-3xl">💼</span>
            </div>
          </div>

          {/* Off Days */}
          <div className={`rounded-xl p-6 shadow-md border ${
            isDark 
              ? 'bg-gradient-to-br from-rose-900/30 to-rose-800/20 border-rose-700/30' 
              : 'bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200'
          } hover:shadow-lg transition-all`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>Off Days</p>
                <p className={`text-4xl font-black mt-2 ${isDark ? 'text-rose-400' : 'text-rose-700'}`}>{totalOffDays}</p>
              </div>
              <span className="text-3xl">🏖️</span>
            </div>
          </div>
        </div>

        {/* Trainers Table */}
        <div className={`rounded-xl shadow-md border ${
          isDark 
            ? 'bg-gray-900 border-gray-800' 
            : 'bg-white border-gray-200'
        } overflow-hidden`}>
          <TrainersTable
            trainers={filtered}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>

        {/* Recent Reviews & Insights at Bottom */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Reviews */}
          <div className="lg:col-span-2">
            <div className={`rounded-xl p-6 border shadow-md ${
              isDark 
                ? 'bg-gray-900/50 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}>
              <h3 className={`text-xl font-bold mb-6 flex items-center gap-2 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                💬 Recent Client Reviews
              </h3>
              
              <div className="space-y-3">
                {trainers.flatMap(t => t.reviews).slice(0,6).map((r, idx) => (
                  <div 
                    key={idx} 
                    className={`p-4 rounded-lg border transition-all hover:shadow-sm ${
                      isDark 
                        ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-800' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {r.author.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {r.author}
                        </p>
                        <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {r.text}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Insights */}
          <div className={`rounded-xl p-6 border shadow-md h-fit ${
            isDark 
              ? 'bg-gray-900/50 border-gray-700' 
              : 'bg-white border-gray-200'
          }`}>
            <h3 className={`text-xl font-bold mb-6 flex items-center gap-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              📊 Insights
            </h3>
            
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/30' : 'bg-gray-50'}`}>
                <p className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Avg Clients/Trainer
                </p>
                <p className={`text-3xl font-black mt-2 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                  {(trainers.reduce((s,t)=>s+t.activeClients,0) / trainers.length).toFixed(1)}
                </p>
              </div>

              <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/30' : 'bg-gray-50'}`}>
                <p className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Work/Off Ratio
                </p>
                <p className={`text-3xl font-black mt-2 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                  {(totalDaysWorked / (totalDaysWorked + totalOffDays) * 100).toFixed(0)}%
                </p>
              </div>

              <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800/30' : 'bg-gray-50'}`}>
                <p className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Total Salary Cost
                </p>
                <p className={`text-2xl font-black mt-2 ${isDark ? 'text-yellow-400' : 'text-yellow-600'}`}>
                  {trainers.length > 0 ? '💰 ' + trainers.length * 3000 : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



