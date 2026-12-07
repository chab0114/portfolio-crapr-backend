const mongoose = require("mongoose");
const shitSchema = new mongoose.Schema({
  name: { type: String, minlength: 3, maxlength: 50, required: true },
  smell: { type: Number, min: 0, max: 25 },
});

module.exports = mongoose.model("Shit", shitSchema);
