// src/components/members/MembersTable.jsx

import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../hooks/useTheme';

const MembersTable = ({ members, onView, onEdit, onDelete }) => {
    const { isDark } = useTheme();
    const [openId, setOpenId] = useState(null);
    const menuRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpenId(null);
            }
        };
        document.addEventListener('click', handler);
        return () => document.removeEventListener('click', handler);
    }, []);
    // Helper function to render status based on expiry date or boolean
    const getStatusDisplay = (member) => {
        const expiry = member.expiryDate || member.endDate || member.expiresAt;
        const isActive = (member.active === true) || (expiry && new Date(expiry) > new Date());

        const statusText = isActive ? 'Active' : 'Expired';
        const textColor = isActive ? 'text-green-600' : 'text-red-500';

        return (
            <span className={`font-semibold ${textColor}`}>
                {statusText}
            </span>
        );
    };

    // Helper to format date (e.g., 2024-12-15)
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
    };

    return (
        <div className={`rounded-xl shadow-lg overflow-hidden ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'}`}>
            <div className="overflow-x-auto">
                <table className={`min-w-full divide-y ${isDark ? 'divide-gray-800' : 'divide-gray-200'}`}>
                    <thead className="bg-gradient-to-r from-indigo-600 to-indigo-500">
                        <tr>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Name</th>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Email</th>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Phone</th>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Plan</th>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Expiry</th>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Status</th>
                            <th scope="col" className="px-6 py-4 text-sm font-bold tracking-wide text-left text-white uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className={`${isDark ? 'bg-gray-900 divide-gray-800' : 'bg-white divide-gray-200'} divide-y`}>
                        {members.map(member => (
                            <tr key={member._id || member.id || Math.random()} className={`transition duration-200 border-b ${isDark ? 'hover:bg-gray-800 border-gray-800' : 'hover:bg-indigo-50 border-gray-100'}`}>
                                <td className={`px-6 py-5 whitespace-nowrap text-sm font-semibold flex items-center gap-3 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                                    <div className="flex items-center justify-center w-10 h-10 text-white rounded-full bg-gradient-to-br from-indigo-200 to-indigo-400">
                                        {/* user icon */}
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a5 5 0 100-10 5 5 0 000 10z" /><path fillRule="evenodd" d="M.458 16.042A8 8 0 1116.042.458 13 13 0 0010 15c-2.5 0-4.9-.7-6.542-1.958z" clipRule="evenodd" /></svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold">{member.fullName || member.name || member.user?.name || 'N/A'}</div>
                                        <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{member.membershipPlan || member.membershipType || '—'}</div>
                                    </div>
                                </td>
                                <td className={`px-6 py-5 whitespace-nowrap text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{member.email || member.user?.email || 'N/A'}</td>
                                <td className={`px-6 py-5 whitespace-nowrap text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{member.phone || member.user?.phone || 'N/A'}</td>
                                <td className={`px-6 py-5 whitespace-nowrap text-sm font-medium capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{member.membershipPlan || member.membershipType || 'N/A'}</td>
                                <td className={`px-6 py-5 whitespace-nowrap text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{formatDate(member.expiryDate || member.endDate)}</td>
                                <td className="px-6 py-5 text-sm whitespace-nowrap">
                                    {getStatusDisplay(member)}
                                </td>
                                <td className="relative px-6 py-4 text-sm font-medium whitespace-nowrap" ref={openId === (member._id || member.id) ? menuRef : null}>
                                    <div className="flex items-center justify-end">
                                        <button onClick={(e) => { e.stopPropagation(); setOpenId(openId === (member._id || member.id) ? null : (member._id || member.id)); }} className="p-2 rounded-full hover:bg-gray-100">
                                            <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} viewBox="0 0 20 20" fill="currentColor"><path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM18 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                        </button>

                                        {openId === (member._id || member.id) && (
                                            <div className={`absolute right-4 top-10 w-40 border rounded shadow-md z-50 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white'}`} onClick={(e) => e.stopPropagation()}>
                                                <button onClick={() => { setOpenId(null); onView && onView(member); }} className={`w-full text-left px-4 py-2 flex items-center gap-2 transition ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-600" viewBox="0 0 20 20" fill="currentColor"><path d="M2 10a8 8 0 1116 0A8 8 0 012 10zm8-4a1 1 0 100 2 1 1 0 000-2z" /></svg>
                                                    <span className={isDark ? 'text-gray-200' : 'text-gray-800'}>View</span>
                                                </button>
                                                <button onClick={() => { setOpenId(null); onEdit && onEdit(member); }} className={`w-full text-left px-4 py-3 flex items-center gap-3 border-b transition ${isDark ? 'hover:bg-gray-700 border-gray-700' : 'hover:bg-teal-50'}`}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-teal-600" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>
                                                    <div className="flex-1">
                                                        <div className={`font-semibold text-sm ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Edit</div>
                                                        <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Update member</div>
                                                    </div>
                                                </button>
                                                <button onClick={() => { setOpenId(null); onDelete && onDelete(member); }} className={`w-full text-left px-4 py-3 flex items-center gap-3 transition ${isDark ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-red-50 text-red-600'}`}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                                    <div className="flex-1">
                                                        <div className="text-sm font-semibold">Delete</div>
                                                        <div className={`text-xs ${isDark ? 'text-red-400' : 'text-red-500'}`}>Remove member</div>
                                                    </div>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {members.length === 0 && (
                            <tr><td colSpan="7" className={`text-center py-10 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>No members found in the system.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MembersTable;