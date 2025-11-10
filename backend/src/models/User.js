const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  email: String,
  passwordHash: String,
  role: { type: String, enum: ['user','admin'], default: 'user' }
});

UserSchema.methods.setPassword = async function(pw) {
  this.passwordHash = await bcrypt.hash(pw, 10);
};
UserSchema.methods.verifyPassword = async function(pw) {
  const bcrypt = require('bcrypt');
  return bcrypt.compare(pw, this.passwordHash);
};

module.exports = mongoose.model('User', UserSchema);
