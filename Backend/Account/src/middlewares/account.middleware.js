
import jwt from "jsonwebtoken";
import config from "../config/config.js";


const accountMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const decoded=jwt.verify(token,config.JWT_SECRET);
        
        if (!decoded || !decoded.id) {
            return res.status(401).json({ message: "Invalid token" });
        }
      
        req.user = decoded;
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export { accountMiddleware}; 