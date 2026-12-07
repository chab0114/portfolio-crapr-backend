const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const User = require("./User.js");

//  Embedded Point Schema (location)
const PointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], required: true },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (arr) => arr.length === 2,
        message: "Coordinates must be [longitude, latitude]",
      },
    },
  },
  { _id: false }
);

//  Embedded Suggestion Schema
const SuggestionSchema = new Schema(
  {
    address: { type: String, required: true, minlength: 3, maxlength: 255 },
    date: { type: Date, required: true },
    time: { type: String, required: true },
  },
  { _id: false }
);

// Crap Schema
const CrapSchema = new Schema(
  {
    title: { type: String, required: true, minlength: 3, maxlength: 255 },
    description: { type: String, required: true, minlength: 3, maxlength: 255 },
    location: { type: PointSchema, required: true }, // Embedded Schema
    images: { type: [String], required: true },
    status: {
      type: String,
      required: true,
      enum: ["AVAILABLE", "INTERESTED", "SCHEDULED", "AGREED", "FLUSHED"],
    },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    buyer: { type: Schema.Types.ObjectId, ref: "User", default: null },
    suggestion: { type: SuggestionSchema, default: null }, // Embedded Schema
  },
  { timestamps: true }
);

// 1️ 确保索引变量大小写正确
CrapSchema.index({ location: "2dsphere" });

module.exports = model("Crap", CrapSchema);
