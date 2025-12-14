import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMembers } from "../../redux/slices/memberSlice"; // adjust path if different
import { Users, CheckCircle2, Slash } from "lucide-react"; // or react-icons if you use that

const StatCard = ({ title, value, gradient, icon }) => (
  <div className={`rounded-xl shadow-lg p-5 text-white ${gradient}`}>
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-lg bg-white/10">
        {icon}
      </div>
      <div>
        <p className="text-sm opacity-90">{title}</p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
      </div>
    </div>
  </div>
);

export default function MembersCard() {
  const dispatch = useDispatch();
  const members = useSelector((s) => s.members.list || []);
  const loading = useSelector((s) => s.members.loading);

  // Fetch members if not loaded (keeps cards live)
  useEffect(() => {
    if (!members || members.length === 0) dispatch(fetchMembers());
  }, [dispatch]); // intentionally not dependent on members length to avoid double-fetch with RTK caching

  // compute stats with useMemo for perf
  const stats = useMemo(() => {
    const total = members.length;
    const now = new Date();
    let active = 0;
    let expired = 0;

    for (const m of members) {
      // prefer endDate / expiry / endDate-field names — try both common keys
      const endDateRaw = m.endDate ?? m.expiry ?? m.end_date ?? m.expiryDate;
      const endDate = endDateRaw ? new Date(endDateRaw) : null;

      if (endDate && endDate < now) expired++;
      else active++;
    }

    return { total, active, expired };
  }, [members]);

  // loading fallback
  if (loading && (!members || members.length === 0)) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl p-6 bg-gray-50 animate-pulse" />
        <div className="rounded-xl p-6 bg-gray-50 animate-pulse" />
        <div className="rounded-xl p-6 bg-gray-50 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
      <StatCard
        title="Total Members"
        value={stats.total ?? 0}
        gradient="bg-gradient-to-r from-purple-600 to-indigo-600"
        icon={<Users size={28} className="text-white" />}
      />

      <StatCard
        title="Active Members"
        value={stats.active ?? 0}
        gradient="bg-gradient-to-r from-green-500 to-emerald-500"
        icon={<CheckCircle2 size={28} className="text-white" />}
      />

      <StatCard
        title="Expired / Inactive"
        value={stats.expired ?? 0}
        gradient="bg-gradient-to-r from-red-500 to-pink-500"
        icon={<Slash size={28} className="text-white" />}
      />
    </div>
  );
}
