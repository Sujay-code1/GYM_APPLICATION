import { createSlice } from '@reduxjs/toolkit';

const membersSlice = createSlice({
    name: 'members',
    initialState: {
        list: [],
        isLoading: false, // <-- ADDED: Necessary for UI loading state
        error: null,      // <-- ADDED: Necessary for error reporting
    },
    reducers: {
        // --- Reducers required for API Interaction (Fixes your import errors) ---
        setLoading: (state, action) => { // <-- ADDED
            state.isLoading = action.payload;
            state.error = null;
        },
        setError: (state, action) => { // <-- ADDED (Fixes the setError error)
            state.error = action.payload;
            state.isLoading = false;
        },
        setMembers: (state, action) => { // <-- ADDED (Used to populate the initial list)
            state.list = action.payload;
            state.isLoading = false;
            state.error = null;
        },
        
        // --- Reducers provided in your latest structure ---
        addMember: (state, action) => {
            state.list.push(action.payload);
        },
        updateMember: (state, action) => {
            const index = state.list.findIndex(m => m.id === action.payload.id);
            if (index !== -1) state.list[index] = action.payload;
        },
        deleteMember: (state, action) => {
            state.list = state.list.filter(m => m.id !== action.payload);
        }
    }
});

// IMPORTANT: Export all actions, including the ones needed for data fetching
export const { 
    setMembers, 
    setLoading, 
    setError, 
    addMember, 
    updateMember, 
    deleteMember 
} = membersSlice.actions; 

export default membersSlice.reducer;