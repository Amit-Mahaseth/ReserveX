import AccountModel from "../models/account.model.js";

async function createAccount(req, res) {

    try {
    
const userId = req.user.id || req.user._id;

if(!userId){
    return res.status(400).json({ message: "Invalid user" });
}

const createAccount = await AccountModel.create({
    userId: userId,
});

return res.status(201).json({
     message: "Account created successfully",
      account: createAccount
    });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export default { createAccount };