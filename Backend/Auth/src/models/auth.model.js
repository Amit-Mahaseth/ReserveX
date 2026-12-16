import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
    {
        fullName: {
            firstName: {
                type: String,
                required: true,
                trim: true,
            },
            lastName: {
                type: String,
                required: true,
                trim: true,
            },
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
            unique: [true, "Email already exists"],
        },
        password: {
            type: String,
            required: true,
            minlength: [6, "Password must be at least 6 characters long"],
            select: false, // Exclude password from query results by default
        },
        profileImage: {
            type: String,
            default: "https://res.cloudinary.com/dxjv0gq4f/image/upload/v1690911681/default-profile-image_owzq3k.png",
        },
        
        googleid:{
            type: String,
            unique: true
        },
        
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    if(!this.isModified("password")) return

    const hashedPassword = await bcrypt.hash(this.password, 10);
    this.password = hashedPassword;
    
})
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};
const UserModel = mongoose.model("User", userSchema);

export default UserModel;
