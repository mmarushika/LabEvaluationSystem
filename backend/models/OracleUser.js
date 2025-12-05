const mongoose = require('mongoose');

const oracleUserSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    oracleUsername: { type: String, required: true, unique: true },
    oraclePassword: { type: String, required: true },
    expiresAt: { type: Date },  
    status: {
        type: String,
        enum: ['active', 'disabled'],
        default: 'active'
    }
},  
{
    timestamps : true
}
);

module.exports = mongoose.model('OracleUser', oracleUserSchema);