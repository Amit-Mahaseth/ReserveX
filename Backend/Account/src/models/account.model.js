import mongoose from "mongoose";

const AccountSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"Account Must be Associated With User"],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Status can be Active ,Frozen and Closed"
        },
        default:'ACTIVE'
    },
    currency:{
type:String,
required:[true,"Currency is Required For Creating An Account"],
default:"INR"
    }

},{
    timestamps:true
})
AccountSchema.index({user:1,status:1})
AccountSchema.methods.getamount=function(){
    

}

const AccountModel=mongoose.model("account",AccountSchema)
export default AccountModel