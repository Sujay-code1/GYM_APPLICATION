import React, { useState } from "react";
import { useTheme } from "../../hooks/useTheme";

export default function AddTrainerForm({ onAdd, onCancel }) {
  const { isDark } = useTheme();
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    experience: "",
    certified: false,
    certification: "",
    salary: "",
    services: "",
    joinDate: "",
    rating: "",
    activeClients: 0,
    daysWorked: 0,
    offDays: 0,
  });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newTrainer = {
      id: Date.now(),
      name: form.name,
      email: form.email,
      mobile: form.mobile,
      experience: form.experience,
      certified: form.certified,
      certification: form.certification,
      salary: form.salary,
      services: form.services ? form.services.split(",").map(s => s.trim()) : [],
      joinDate: form.joinDate,
      rating: parseFloat(form.rating) || 0,
      activeClients: Number(form.activeClients) || 0,
      daysWorked: Number(form.daysWorked) || 0,
      offDays: Number(form.offDays) || 0,
      reviews: [],
    };
    onAdd && onAdd(newTrainer);
    setForm({
      name: "",
      email: "",
      mobile: "",
      experience: "",
      certified: false,
      certification: "",
      salary: "",
      services: "",
      joinDate: "",
      rating: "",
      activeClients: 0,
      daysWorked: 0,
      offDays: 0,
    });
  }

  const inputClass = `w-full px-4 py-2 rounded-lg border transition-all ${
    isDark 
      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
  } focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Full Name *</label>
          <input className={inputClass} placeholder="John Doe" value={form.name} onChange={e => update('name', e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Email</label>
          <input className={inputClass} placeholder="john@example.com" value={form.email} onChange={e => update('email', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Mobile</label>
          <input className={inputClass} placeholder="+1 555-0000" value={form.mobile} onChange={e => update('mobile', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Experience</label>
          <input className={inputClass} placeholder="5 years" value={form.experience} onChange={e => update('experience', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Salary</label>
          <input className={inputClass} placeholder="$3000" value={form.salary} onChange={e => update('salary', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Active Clients</label>
          <input className={inputClass} placeholder="0" type="number" value={form.activeClients} onChange={e => update('activeClients', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">⭐ Rating</label>
          <input className={inputClass} placeholder="4.5" value={form.rating} onChange={e => update('rating', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Join Date</label>
          <input className={inputClass} placeholder="2024-12-14" value={form.joinDate} onChange={e => update('joinDate', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Days Worked</label>
          <input className={inputClass} placeholder="200" type="number" value={form.daysWorked} onChange={e => update('daysWorked', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Off Days</label>
          <input className={inputClass} placeholder="10" type="number" value={form.offDays} onChange={e => update('offDays', e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Services</label>
          <input className={inputClass} placeholder="Personal Training, Nutrition" value={form.services} onChange={e => update('services', e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="certified" className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
            <input 
              id="certified" 
              type="checkbox" 
              checked={form.certified} 
              onChange={e => update('certified', e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-semibold text-gray-900 dark:text-white">✓ Certified Trainer</span>
          </label>
        </div>
        {form.certified && (
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Certification (NASM, ACE, etc.)</label>
            <input className={inputClass} placeholder="NASM" value={form.certification} onChange={e => update('certification', e.target.value)} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
        <button 
          type="button" 
          onClick={onCancel} 
          className={`px-6 py-2 font-bold rounded-lg transition-all ${
            isDark 
              ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
          }`}
        >
          Cancel
        </button>
        <button 
          type="submit" 
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-all"
        >
          ✓ Add Trainer
        </button>
      </div>
    </form>
  );
}
