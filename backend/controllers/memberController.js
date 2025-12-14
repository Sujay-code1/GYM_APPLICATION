import Member from "../models/Member.js";
import User from "../models/User.js";
// You will likely need bcrypt or similar for password hashing:
// import bcrypt from 'bcryptjs'; 

// === 1. CREATE MEMBER ===
export const createMember = async (req, res, next) => {
    try {
        // Extract membership details from request
        const { fullName, email, phone, address, membershipPlan, joinDate, expiryDate } = req.body;
        
        // Validate required fields
        if (!fullName || !email || !phone || !membershipPlan) {
            return res.status(400).json({ message: "Missing required fields: fullName, email, phone, membershipPlan" });
        }

        // Check if member with this email already exists
        const existingMember = await Member.findOne({ email });
        if (existingMember) {
            return res.status(400).json({ message: "Member with this email already exists" });
        }
        
        // Create the Member entry
        const member = await Member.create({
            fullName,
            email,
            phone,
            address,
            membershipPlan,
            joinDate: joinDate || new Date(),
            expiryDate: expiryDate || new Date(),
        });

        // Return the created member (raw) to match frontend expectations
        res.status(201).json(member);
        
    } catch (err) {
        next(err);
    }
};

// === 2. LIST ALL MEMBERS ===
export const listMembers = async (req, res, next) => {
    try {
        const members = await Member.find();
        // Return plain array to match frontend expectations
        res.json(members);
    } catch (err) {
        next(err);
    }
};

// === 3. GET SINGLE MEMBER ===
export const getMember = async (req, res, next) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ message: "Member not found" });
        }
        res.json(member);
    } catch (err) {
        next(err);
    }
};

// === 4. UPDATE MEMBER ===
export const updateMember = async (req, res, next) => {
    try {
        const member = await Member.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );
        
        if (!member) {
            return res.status(404).json({ message: "Member not found" });
        }
        
        res.json(member);
    } catch (err) {
        next(err);
    }
};

// === 5. DELETE MEMBER ===
export const deleteMember = async (req, res, next) => {
    try {
        const member = await Member.findByIdAndDelete(req.params.id);
        if (!member) {
            return res.status(404).json({ message: "Member not found" });
        }
        res.json({ 
            success: true,
            message: "Member deleted successfully" 
        });
    } catch (err) {
        next(err);
    }
}