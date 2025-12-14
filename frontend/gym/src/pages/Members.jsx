// src/pages/Members.jsx

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMembers, deleteMember as apiDeleteMember } from '../services/apiService.js';
import { setMembers, setLoading, setError, deleteMember as deleteMemberAction } from '../redux/membersSlice.js'; 
import { toast } from 'react-hot-toast';
import MembersTable from '../components/members/MembersTable';
import AddMemberForm from '../components/members/AddMemberForm';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { useTheme } from '../hooks/useTheme';

const Members = () => {
    const { isDark } = useTheme();
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All Members');
    const { list: members, isLoading, error } = useSelector(state => state.members);
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchMembers = async () => {
            dispatch(setLoading(true));
            try {
                const data = await getMembers();
                // Ensure data is an array before setting
                if (Array.isArray(data)) {
                    dispatch(setMembers(data)); 
                } else {
                    // Handle case where API returns a non-array (e.g., { message: "No members" })
                    dispatch(setMembers([])); 
                }
            } catch (err) {
                console.error("Failed to fetch members:", err);
                dispatch(setError("Could not load members list."));
            }
        };

        fetchMembers();
    }, [dispatch]);

    // Pagination state
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Modal state for view/edit
    const [viewMember, setViewMember] = useState(null);
    const [editMember, setEditMember] = useState(null);

    const filteredMembers = members.filter(member => {
        const matchesSearch = member.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              member.email?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    // Totals
    const totalMembers = members.length;
    const activeCount = members.filter(m => {
        const expiry = m.expiryDate || m.endDate || m.expiresAt;
        return (m.active === true) || (expiry && new Date(expiry) > new Date());
    }).length;
    const expiredCount = totalMembers - activeCount;

    // Pagination calculations
    const totalPages = Math.max(1, Math.ceil(filteredMembers.length / perPage));
    const paginatedMembers = filteredMembers.slice((page - 1) * perPage, page * perPage);

    // Handlers for view/edit/delete actions
    const handleView = (member) => {
        setViewMember(member);
    };

    const handleEdit = (member) => {
        setEditMember(member);
        setShowForm(true);
    };

    const handleDelete = async (member) => {
        const id = member._id || member.id;
        if (!id) return toast.error('Cannot determine member id');
        if (!window.confirm('Delete this member? This action cannot be undone.')) return;
        try {
            await apiDeleteMember(id);
            dispatch(deleteMemberAction(id));
            toast.success('Member deleted');
        } catch (err) {
            console.error('Delete failed', err);
            toast.error('Failed to delete member');
        }
    };

    return (
        <ErrorBoundary>
        <div className={`p-8 min-h-screen ${isDark ? 'bg-gradient-to-b from-gray-950 to-gray-900' : 'bg-gradient-to-b from-gray-50 to-white'}`}>
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className={`text-4xl font-extrabold flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-indigo-600" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a5 5 0 100-10 5 5 0 000 10z" /><path fillRule="evenodd" d="M.458 16.042A8 8 0 1116.042.458 13 13 0 0010 15c-2.5 0-4.9-.7-6.542-1.958z" clipRule="evenodd" /></svg>
                            Members Management
                        </h1>
                        <p className={`mt-2 flex items-center gap-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-teal-600" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/></svg>
                            View, edit, and manage all gym members
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative w-80">
                            <input
                                type="search"
                                placeholder="Search members by name or email"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full py-3 pl-12 pr-4 border border-gray-200 rounded-full shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                            <svg className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-4 top-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>

                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm"
                        >
                            <option>All Members</option>
                            <option>Active</option>
                            <option>Expired</option>
                        </select>

                        <button
                            className="flex items-center gap-3 px-5 py-3 font-semibold text-white transition transform rounded-full shadow-lg bg-gradient-to-r from-indigo-600 to-teal-500 hover:shadow-xl hover:scale-105"
                            onClick={() => setShowForm(true)}
                            title="Add a new member to the system"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Member
                        </button>
                    </div>
                </div>
            </div>

            {/* Add / Edit Member Modal (popup) */}
            {showForm && !editMember && (
                <AddMemberForm
                    onCancel={() => setShowForm(false)}
                    onSuccess={() => {
                        setShowForm(false);
                    }}
                />
            )}
            {showForm && editMember && (
                <AddMemberForm
                    initialData={editMember}
                    onCancel={() => { setEditMember(null); setShowForm(false); }}
                    onSuccess={() => { setEditMember(null); setShowForm(false); }}
                />
            )}
            {editMember && (
                <AddMemberForm
                    initialData={editMember}
                    onCancel={() => setEditMember(null)}
                    onSuccess={() => setEditMember(null)}
                />
            )}

            {/* View Member Modal */}
            {viewMember && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50">
                    <div className="relative w-full max-w-lg p-6 bg-white shadow-2xl rounded-xl">
                        <button onClick={() => setViewMember(null)} className="absolute text-gray-500 top-4 right-4 hover:text-gray-700">✕</button>
                        <div className="flex items-center gap-3 mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-indigo-600" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>
                            <h3 className="text-2xl font-bold text-gray-900">Member Details</h3>
                        </div>
                        <div className="p-4 space-y-3 rounded-lg bg-gray-50">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-indigo-600" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>Name:</span>
                                <span className="font-semibold text-gray-900">{viewMember.fullName || viewMember.name || viewMember.user?.name}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-teal-600" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>Email:</span>
                                <span className="font-semibold text-gray-900">{viewMember.email || viewMember.user?.email}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-600" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.79l.291 1.437a1 1 0 00.963.807h6.418a1 1 0 00.963-.807l.291-1.437A1 1 0 0116.847 2H18a1 1 0 011 1v14a2 2 0 01-2 2H4a2 2 0 01-2-2V3z"/></svg>Phone:</span>
                                <span className="font-semibold text-gray-900">{viewMember.phone || viewMember.user?.phone}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-purple-600" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 0-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 8a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zm10-6a1 1 0 01.9.5l2.83 4.72a1 1 0 11-1.6 1.04L16 8.66l-1.13 1.86a1 1 0 11-1.6-1.04l2.83-4.72A1 1 0 0115 4z" clipRule="evenodd"/></svg>Plan:</span>
                                <span className="font-semibold text-gray-900">{viewMember.membershipPlan || viewMember.membershipType}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-sm text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-red-600" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 111.414 1.414L7.414 6l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/></svg>Expiry:</span>
                                <span className="font-semibold text-gray-900">{viewMember.expiryDate || viewMember.endDate || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Display */}
            <div className={`rounded-2xl shadow-xl overflow-hidden ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'}`}>
                {/* Summary cards */}
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
                    <div className="p-4 text-white rounded-lg shadow-sm bg-gradient-to-br from-indigo-600 to-indigo-400">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm font-semibold opacity-95">Total Members</div>
                                <div className="mt-1 text-2xl font-bold">{totalMembers}</div>
                            </div>
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a5 5 0 100-10 5 5 0 000 10z" /><path fillRule="evenodd" d="M.458 16.042A8 8 0 1116.042.458 13 13 0 0010 15c-2.5 0-4.9-.7-6.542-1.958z" clipRule="evenodd" /></svg>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 text-white rounded-lg shadow-sm bg-gradient-to-br from-green-500 to-green-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm font-semibold opacity-95">Active</div>
                                <div className="mt-1 text-2xl font-bold">{activeCount}</div>
                            </div>
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.707a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 10-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 text-white rounded-lg shadow-sm bg-gradient-to-br from-red-500 to-red-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm font-semibold opacity-95">Expired</div>
                                <div className="mt-1 text-2xl font-bold">{expiredCount}</div>
                            </div>
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor"><path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.451 9.69A1.75 1.75 0 0116.68 16H3.32a1.75 1.75 0 01-1.514-2.211l5.451-9.69z" /></svg>
                            </div>
                        </div>
                    </div>
                </div>
                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="inline-block w-12 h-12 mb-4 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
                            <p className="font-medium text-gray-600">Loading members...</p>
                        </div>
                    </div>
                )}
                
                {error && (
                    <div className="p-6">
                        <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                            <p className="font-medium text-red-800">Error: {error}</p>
                        </div>
                    </div>
                )}
                
                {!isLoading && !error && filteredMembers.length === 0 && (
                    <div className="flex flex-col items-center justify-center px-6 py-12">
                        <svg className="w-16 h-16 mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 6a3 3 0 11-6 0 3 3 0 016 0zM6 20a9 9 0 0118 0v-2a9 9 0 00-18 0v2z" />
                        </svg>
                        <p className="text-lg font-medium text-gray-600">No members found</p>
                        <p className="mt-1 text-sm text-gray-500">Add your first member to get started</p>
                    </div>
                )}
                
                {!isLoading && !error && filteredMembers.length > 0 && (
                    <>
                        <MembersTable members={paginatedMembers} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />

                        {/* Pagination controls */}
                        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                            <div className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-indigo-600" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>
                                <span className="text-sm font-semibold text-gray-700">Showing <span className="font-bold text-indigo-600">{(page-1)*perPage + 1}</span> - <span className="font-bold text-indigo-600">{Math.min(page*perPage, filteredMembers.length)}</span> of <span className="font-bold text-indigo-600">{filteredMembers.length}</span></span>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <label className="text-sm font-semibold text-gray-700">Per page:</label>
                                    <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className="px-3 py-2 text-sm font-medium text-gray-700 transition border border-gray-300 rounded-lg hover:border-indigo-500 focus:ring-2 focus:ring-indigo-500">
                                        <option value={5}>5</option>
                                        <option value={10}>10</option>
                                        <option value={25}>25</option>
                                    </select>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p-1))} className="flex items-center justify-center w-10 h-10 font-semibold text-gray-700 transition border border-gray-300 rounded-lg hover:bg-indigo-50 hover:border-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <span className="px-3 py-2 text-sm font-bold text-indigo-600 rounded-lg bg-indigo-50">{page}</span>
                                        <span className="text-sm font-semibold text-gray-500">/</span>
                                        <span className="px-3 py-2 text-sm font-bold text-gray-700">{totalPages}</span>
                                    </div>
                                    <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p+1))} className="flex items-center justify-center w-10 h-10 font-semibold text-gray-700 transition border border-gray-300 rounded-lg hover:bg-indigo-50 hover:border-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/></svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
        </ErrorBoundary>
    );
};

export default Members;