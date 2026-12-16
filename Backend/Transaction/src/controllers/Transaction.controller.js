import TransactionModel from "../models/Transaction.model.js";


async function CreateTransaction(req, res) {
try{
const {fromaccount, toaccount, amount,idempotencykey} = req.body;
if(!fromaccount || !toaccount || !amount || !idempotencykey){
    return res.status(400).json({message: "fromaccount, toaccount, amount and idempotencykey are required"});
}

const FromUserAccount=TransactionModel.findOne({
    _id: fromaccount
});
const ToUserAccount=TransactionModel.findOne({
    _id: toaccount
});

if(!FromUserAccount || !ToUserAccount){
    return res.status(400).json({message: "fromaccount or toaccount does not exist"});
}

const existingTransaction = await TransactionModel.findOne({ idompotencyKey: idempotencykey });
if (existingTransaction) {
    if(existingTransaction.status === "COMPLETED") {
        return res.status(200).json({message: "Transaction already completed", transaction: existingTransaction});
    }
    if(existingTransaction.status === "PENDING") {
        return res.status(200).json({message: "Transaction is pending"});
    }
    if(existingTransaction.status === "FAILED") {
        return res.status(200).json({message: "Transaction has failed"});

    }
if(existingTransaction.status === "REVERSED") {
    return res.status(200).json({message: "Transaction has been reversed please retry the transaction again"});
}
if(FromUserAccount._id.toString() === ToUserAccount._id.toString()){
    return res.status(400).json({message: "fromaccount and toaccount cannot be the same"});
}

if(FromUserAccount.status !== "ACTIVE" || ToUserAccount.status !== "ACTIVE"){
    return res.status(400).json({message: "fromaccount and toaccount must be ACTIVE"});
}
if(amount <= 0){
    return res.status(400).json({message: "Amount must be greater than 0"});
}
if(FromUserAccount.amount < amount){
    return res.status(400).json({message: "Insufficient funds in fromaccount"});
}
}
}

catch(err){
    console.log(err);
    res.status(500).json({message: "Internal Server Error", error: err.message})
}
}

export { CreateTransaction };