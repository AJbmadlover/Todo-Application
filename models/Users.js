const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {type:String, required:true, unique: true, trim:true, minlength:3},
    passwordHash: {type:String, required:true}
}, {timestamp: true}
);


module.exports = mongoose.model('User', userSchema);