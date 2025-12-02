import mongoose from 'mongoose';
import bycrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    // Core passenger fields
    mobileNumber: {
        type: String,
        unique: true,
        sparse: true,
        match: /^[0-9]{10}$/, // 10-digit mobile number
    },
    name: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['Passenger', 'Admin'],
        required: true,
    },
    
    // Admin-only fields
    email: {
        type: String,
        unique: true,
        sparse: true,
    },
    password: {
        type: String,
        required: function(){ return this.role === 'Admin'; },
    },
    
    // OTP fields (for both passengers and admins)
    otp: {
        type: String,
    },
    otpExpires: {
        type: Date,
    },
    
    // Session management
    refreshToken: {
        type: String,
    }
}, { timestamps: true });

// Only hash password if it exists (for admins)
userSchema.pre('save', async function(next) {
    if (!this.password || !this.isModified('password')) {
        return next();
    }
    const salt = await bycrypt.genSalt(10);
    this.password = await bycrypt.hash(this.password, salt);
    next();
});

// Compare password (for admin login)
userSchema.methods.comparePassword = async function(enteredPassword) {
    if (!this.password) return false;
    return await bycrypt.compare(enteredPassword, this.password);
};
const User = mongoose.model('User', userSchema);

export default User;