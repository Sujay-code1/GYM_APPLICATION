import React, { useState, useEffect } from "react";
import { toast } from 'react-hot-toast';
import { useDispatch } from "react-redux";
import { createMember, updateMember as apiUpdateMember } from "../../services/apiService.js";
import { addMember as addMemberAction, updateMember as updateMemberAction } from "../../redux/membersSlice.js";
import { useTheme } from "../../hooks/useTheme";

const AddMemberForm = ({ onCancel, onSuccess, initialData = null }) => {
  const { isDark } = useTheme();
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    membershipPlan: "",
    joinDate: new Date().toISOString().split("T")[0],
    expiryDate: "",
  });

  // Prefill when editing
  useEffect(() => {
    if (!initialData) return;
    setFormData(prev => ({
      ...prev,
      fullName: initialData.fullName || initialData.name || prev.fullName,
      email: initialData.email || initialData.user?.email || prev.email,
      phone: initialData.phone || initialData.user?.phone || prev.phone,
      address: initialData.address || prev.address,
      membershipPlan: initialData.membershipPlan || initialData.membershipType || prev.membershipPlan,
      joinDate: initialData.joinDate ? new Date(initialData.joinDate).toISOString().split("T")[0] : prev.joinDate,
      expiryDate: initialData.expiryDate || initialData.endDate || prev.expiryDate,
    }));
  }, [initialData]);

  // Auto calculate expiry when plan OR join date changes
  useEffect(() => {
    if (!formData.membershipPlan) return;

    const join = new Date(formData.joinDate);
    let newDate = new Date(join);

    if (formData.membershipPlan === "Monthly") newDate.setMonth(join.getMonth() + 1);
    if (formData.membershipPlan === "Quarterly") newDate.setMonth(join.getMonth() + 3);
    if (formData.membershipPlan === "Half-Yearly") newDate.setMonth(join.getMonth() + 6);
    if (formData.membershipPlan === "Annually") newDate.setFullYear(join.getFullYear() + 1);

    setFormData(prev => ({
      ...prev,
      expiryDate: newDate.toISOString().split("T")[0],
    }));
  }, [formData.membershipPlan, formData.joinDate]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.membershipPlan) newErrors.membershipPlan = "Membership plan is required";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (initialData && (initialData._id || initialData.id)) {
        const id = initialData._id || initialData.id;
        const res = await apiUpdateMember(id, formData);
        const updated = res.data || res;
        dispatch(updateMemberAction(updated));
        toast.success("Member updated successfully!");
      } else {
        const res = await createMember(formData);
        const created = res.data || res;
        dispatch(addMemberAction(created));
        toast.success("Member added successfully!");
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          address: "",
          membershipPlan: "",
          joinDate: new Date().toISOString().split("T")[0],
          expiryDate: "",
        });
      }
      onSuccess && onSuccess();
    } catch (error) {
      console.error("Error saving member:", error);
      toast.error(error?.message || "Failed to save member");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className={`rounded-xl shadow-2xl w-full max-w-3xl p-6 relative ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'}`}>
        {/* Close button */}
        <button
          onClick={onCancel}
          aria-label="Close"
          className={`absolute top-4 right-4 p-1 rounded-full shadow-sm ${isDark ? 'text-gray-400 hover:text-gray-200 bg-gray-800' : 'text-gray-500 hover:text-gray-700 bg-white'}`}
        >
          ✕
        </button>

        <div className="mb-4">
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Add New Member</h2>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Fill in the details below to register a new member</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name & Email Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Full Name *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'} ${
                errors.fullName ? "border-red-500" : ""
              }`}
              placeholder="John Doe"
            />
            {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
          </div>

          <div>
            <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'} ${
                errors.email ? "border-red-500" : ""
              }`}
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
        </div>

        {/* Phone & Address Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Phone Number *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'} ${
                errors.phone ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="+1 (555) 000-0000"
            />
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'}`}
              placeholder="123 Main Street"
            />
          </div>
        </div>

        {/* Membership Plan */}
        <div>
          <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Membership Plan *</label>
          <select
            name="membershipPlan"
            value={formData.membershipPlan}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'} ${
              errors.membershipPlan ? "border-red-500" : ""
            }`}
          >
            <option value="">-- Select a Plan --</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly (3 months)</option>
            <option value="Half-Yearly">Half-Yearly (6 months)</option>
            <option value="Annually">Annually (12 months)</option>
          </select>
          {errors.membershipPlan && <p className="text-red-500 text-sm mt-1">{errors.membershipPlan}</p>}
        </div>

        {/* Join Date & Expiry Date Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Join Date *</label>
            <input
              type="date"
              name="joinDate"
              value={formData.joinDate}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
            />
          </div>

          <div>
            <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Expiry Date</label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              readOnly
              className={`w-full px-4 py-2 border rounded-lg cursor-not-allowed ${isDark ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-600'}`}
            />
            <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Automatically calculated based on plan</p>
          </div>
        </div>

        {/* Buttons */}
        <div className={`flex justify-end gap-3 pt-6 border-t ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <button
            type="button"
            onClick={onCancel}
            className={`px-6 py-2 font-medium border rounded-lg transition duration-200 ${isDark ? 'text-gray-300 border-gray-700 hover:bg-gray-800' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
          >
            {isSubmitting ? "Adding Member..." : "Add Member"}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default AddMemberForm;
