const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    email: { type: String, required: true, unique: true}, // Ensure unique constraint
    password: { type: String, required: false },
    address: { type: String, required: true },
    phonenumber: { type: String, required: true },
    countery: { type: String, required: true },
    profileimg: { type: String, required: true },
    active: { type: Number, required: true },

    roll: { type: String, required: false },
    emailotp: { type: String, required: false }
});

const User = mongoose.model('User', userSchema);

module.exports = User;