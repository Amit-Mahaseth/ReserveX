import UserModel from "../models/auth.model.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { publishToQueue } from "../broker/rabbitmq.js"
import bcrypt from "bcryptjs";
import crypto from "crypto";
function publishAuthEmail(queueName, payload) {
    publishToQueue(queueName, payload).catch((error) => {
        console.error(`Failed to publish ${queueName} notification:`, error.message)
    })
}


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
   const token = jwt.sign({
        id: newUser._id,
        email: newUser.email,
        fullName: {
          firstName: newUser.fullName.firstName,
          lastName: newUser.fullName.lastName
        }
      }, config.JWT_SECRET, {
        expiresIn: '1d'
      })
      publishAuthEmail('user_registered', {
        email: newUser.email,
        fullName: {
          firstName: newUser.fullName.firstName,
          lastName: newUser.fullName.lastName
        }
      })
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
   const token = jwt.sign({
        id: user._id,
        email: user.email,
        fullName: {
          firstName: user.fullName.firstName,
          lastName: user.fullName.lastName
        }
      }, config.JWT_SECRET, {
        expiresIn: '1d'
      })
        res.cookie("token", token, {
           httpOnly: true,
           
        })
        publishAuthEmail('user_logged_in', {
          email: user.email,
          fullName: {
            firstName: user.fullName.firstName,
            lastName: user.fullName.lastName
          }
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

async function GoogleAuthCallback(req, res) {
    try{

const user = req.user;

if(!user){
    return res.status(401).json({ message: "Authentication failed", success: false });
}
if(!user.emails?.[0]?.value){
    return res.status(401).json({ message: "Google Account Did not Provide an Email Address", success: false });

}
if(!user.id){
    return res.status(401).json({ message: "Google Account Did not Provide an ID", success: false });
}

const isUserExist=await UserModel.findOne({
        $or: [
        { email: user.emails[0].value },
        { googleid: user.id }
      ]
})
    if (isUserExist) {
      const token = jwt.sign({
        id: isUserExist._id,
        email: isUserExist.email,
        fullName: {
          firstName: isUserExist.fullName.firstName,
          lastName: isUserExist.fullName.lastName
        }
      }, config.JWT_SECRET, {
        expiresIn: '1d'
      })

      res.cookie("token", token, {
         httpOnly: true,
      })
      await publishToQueue('user_logged_in', {
        email: isUserExist.email,
        fullName: {
            firstName: isUserExist.fullName.firstName,
            lastName: isUserExist.fullName.lastName
        }
      })
      return res.redirect(config.FRONTEND_URL)
    }   

    const newUser=await UserModel.create({
        googleid:user.id,
        email:user.emails[0].value,
        fullName:{
         firstName: user.name.givenName,
        lastName: user.name.familyName
        },
              profileImage: user.photos?.[0]?.value
    })
    const token = jwt.sign({
      id: newUser._id,
      email: newUser.email,
      fullName: {
        firstName: newUser.fullName.firstName,
        lastName: newUser.fullName.lastName
      }
    }, config.JWT_SECRET, {
      expiresIn: '1d'
    })

    res.cookie("token",token,{
             httpOnly: true,
        })
        return res.redirect(config.FRONTEND_URL)
    }catch(err){
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}
async function  UpdateUserDetails(params) {
    try{

const { fullName:{firstName, lastName},password, profileImage } = req.body;

if(!fullName || !firstName || !lastName || !profileImage){
    return res.status(400).json({ message: "Missing required fields", success: false });
}
if(!password){
    return res.status(400).json({ message: "Password is required", success: false });
}
const updateData={}

if(fullName?.firstName){
    updateData[fullName.firstName]=fullName.firstName.trim()
}
if(fullName?.lastName){
    updateData[fullName.lastName]=fullName.lastName.trim()
}
   if (profileImage) {
      updateData.profileImage = profileImage
    }

    const UpdateUser=await UserModel.findOneAndUpdate(req.user.id,updateData,{
        new:true,
        runValidators:true
    })
if(!UpdateUser){
    return res.status(404).json({
        message:"User Not Found"
    })
}
      const token = jwt.sign({
        id: isUserExist._id,
        email: isUserExist.email,
        fullName: {
          firstName: isUserExist.fullName.firstName,
          lastName: isUserExist.fullName.lastName
        }
      }, config.JWT_SECRET, {
        expiresIn: '1d'
      })
      res.cookie("token",token,{
        httpOnly:true
      })
    }
    catch(err){
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}

async function ForgetPassword(req,res){
    try{
const { email } = req.body;

if(!email){
    return res.status(400).json({ message: "Email is required", success: false });
}

let user = await UserModel.findOne({ email });
if(!user) {
    return res.status(404).json({ message: "User not found", success: false });
}
const otp = crypto.randomInt(100000, 999999).toString();
const OtpHash=await bcrypt.hash(otp,10)
const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // OTP valid for 10 minutes

await UserModel.findByIdAndUpdate(user._id, { resetPasswordOTP: OtpHash, resetPasswordOTPExpiry: otpExpiry });

await publishToQueue('user_forget_password', {
    email: user.email,
    fullName: {
        firstName: user.fullName.firstName,
        lastName: user.fullName.lastName
    },
    otp: otp
});

return res.status(200).json({
message:"Otp Sent to email"
})
    }catch(err){
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}
 async function VerifyOtp(req,res){
    try{
const { email, otp } = req.body;
const user = await UserModel.findOne({ email });
if(!user) {
    return res.status(404).json({ message: "User not found", success: false });
}   
const isOtpValid = await bcrypt.compare(otp, user.resetPasswordOTP);
if(!isOtpValid || user.resetPasswordOTPExpiry < new Date()) {
    return res.status(400).json({ message: "Invalid or expired OTP", success: false });
}
if(!user.resetPasswordOTP || !user.resetPasswordOTPExpiry) {
    return res.status(400).json({ message: "OTP not generated", success: false });
}
if(user.resetPasswordOTPExpiry < new Date()) {
    return res.status(400).json({ message: "OTP has expired", success: false });
}
return res.status(200).json({ message: "OTP verified successfully", success: true });
    }
    catch(err){
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export async function ResetPassword(req,res){
    try{
const { email, newPassword } = req.body;
const user = await UserModel.findOne({ email });
if(!user) {
    return res.status(404).json({ message: "User not found", success: false });
}
if(!user.resetPasswordOTP || !user.resetPasswordOTPExpiry) {    
    return res.status(400).json({ message: "OTP not generated", success: false });
}
const newHashedPassword = await bcrypt.hash(newPassword, 10);
await UserModel.findByIdAndUpdate(user._id, { password: newHashedPassword, resetPasswordOTP: null, resetPasswordOTPExpiry: null });
return res.status(200).json({ message: "Password reset successfully", success: true });
    }catch(err){
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
}
export { registerUser, loginUser, logoutUser, GetMe, GoogleAuthCallback,UpdateUserDetails,ForgetPassword,ResetPassword,VerifyOtp };
