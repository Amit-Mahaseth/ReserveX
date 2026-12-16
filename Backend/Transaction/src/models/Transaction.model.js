import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({

        fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        index: true,
        required: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        index: true,
        required: true
    },
    amount: {
        type: Number,
        required: [ true, "Amount is required for transaction"],
        min: 0
    },
       status:{
        type:String,
        enum:{
            values:["PENDING","COMPLETED","FAILED","REVERSED"],
            message:"Status can be PENDING ,COMPLETED and FAILED"
        },
        default:'PENDING'
       } ,
       idompotencyKey: {
        type: String,
        required: [ true, "Idempotency Key is required for transaction"],
        index: true,
        unique: true
       }

    },{
        timestamps:true
    })

    const TransactionModel = mongoose.model("transaction", transactionSchema);

    export default TransactionModel;