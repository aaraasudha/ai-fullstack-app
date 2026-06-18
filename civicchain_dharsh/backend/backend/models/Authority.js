const mongoose = require("mongoose");

const AuthoritySchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  department: String,
  role: String
});

module.exports = mongoose.model("Authority", AuthoritySchema);