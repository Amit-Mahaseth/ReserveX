import UserModel from "../models/auth.model.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";


async function registerUser(req, res) {
try{
    const { fullName:{ firstName, lastName }, email, password } = req.body;
const existingUser = await UserModel.findOne({ email });
if (existingUser) {
    return res.status(422).json({ 
        message: "Email already exists",
        success: false 
    });
}
const newUser = new UserModel({
    fullName: { firstName, lastName },
    email,
    password,
});
await newUser.save();
    const token = jwt.sign({ id: newUser._id }, config.JWT_SECRET, { expiresIn: "3d" });
    
    res.cookie("token", token, {
        httpOnly: true,
        
    }
    )
res.status(201).json({ message: "User registered successfully",
    user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        profileImage: newUser.profileImage,
    },
    success: true


 });
}catch(err){
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
}

}
async function loginUser(req, res) {
    try{

        const { email, password } = req.body;
        const user = await UserModel.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password", success: false });
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid email or password", success: false });
        }
        const token = jwt.sign({ id: user._id }, config.JWT_SECRET, { expiresIn: "3d" });
        res.cookie("token", token, {
           httpOnly: true,
           
        })
        return res.status(200).json({ message: "User logged in successfully",
        user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            profileImage: user.profileImage,
        },
        success: true
    });

    }catch(err){
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
}
async function logoutUser(req, res) {
    try {
        res.clearCookie("token");
        return res.status(200).json({ message: "User logged out successfully", success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function GetMe(req,res){
try{
const userId = req.user.id;
const user = await UserModel.findById(userId).select("-password");
if (!user) {
    return res.status(404).json({ message: "User not found", success: false });
}
return res.status(200).json({ user, success: true });
}catch(err){
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
}
}

export { registerUser, loginUser, logoutUser, GetMe };
