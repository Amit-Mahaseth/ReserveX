import mongoose from 'mongoose';

const ledgerSchema = new mongoose.Schema({
    account:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        index: true,
        required: [ true, 'Account is required' ],
        immutable: true
    },
    amount:{
        type: Number,
        required: [ true, 'Amount is required' ],
        immutable: true
    },
    transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'transaction',
        index: true,
        required: [ true, 'Transaction must be provided' ],
        immutable: true
    },
    type:{
        type: String,
        enum: ['credit', 'debit'],
        required: [ true, 'Transaction type is required' ],
        immutable: true
    }

})

function PreventLedgerModification(){
    throw new Error('Ledger entries cannot be modified or deleted');
}

ledgerSchema.pre('update', PreventLedgerModification);
ledgerSchema.pre('updateOne', PreventLedgerModification);
ledgerSchema.pre('updateMany', PreventLedgerModification);
ledgerSchema.pre('findOneAndUpdate', PreventLedgerModification);
ledgerSchema.pre('findOneAndDelete', PreventLedgerModification);
ledgerSchema.pre('findOneAndRemove', PreventLedgerModification);
ledgerSchema.pre('deleteOne', PreventLedgerModification);
ledgerSchema.pre('deleteMany', PreventLedgerModification);
ledgerSchema.pre('remove', PreventLedgerModification);
ledgerSchema.pre("save",PreventLedgerModification);
    

const LedgerModel=mongoose.model('ledger', ledgerSchema);

export default LedgerModel;
