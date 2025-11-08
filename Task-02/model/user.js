const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
    },
    email:{
        type: String,
        required: true,
        unique: true,
    },
    userName:{
        type: String,
        required: true,
        unique: true,
    },
    role:{
        type:String,
        default:"NORMAL",
        required:true,
    },
    password:{
        type: String,
        required: true,
    },
    confirmPassword:{
        type: String,
        required: true,
    }
    
},{timestamp: true}
)

const User = mongoose.model('users',userSchema);

module.exports = User;