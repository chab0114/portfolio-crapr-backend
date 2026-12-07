const xss = require("xss");

const sanitize = (str) =>
  xss(str, {
    whiteList: [], // empty, means filter out all tags
    stripIgnoreTag: true, // filter out all HTML not in the whitelist
    stripIgnoreTagBody: ["script"],
    // the script tag is a special case, we need
    // to filter out its content
  });

// const checkType = (value) => {
//   if (Array.isArray(value)) {
//     return value.map(checkType);
//   }
//   if (value instanceof Object) {
//     return stripTags(value);
//   }
//   if (typeof value === "string") {
//     return sanitize(value);
//   }
//   return value;
// };
const checkType = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => checkType(item)); // Recursively process nested arrays
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return stripTags(value); // Sanitize object properties
  }
  if (typeof value === "string") {
    return sanitize(value); // Sanitize strings
  }
  return value; // Return numbers, booleans, etc. as-is
};

const stripTags = (body) => {
  const { ...attributes } = body;

  for (const key in attributes) {
    attributes[key] = checkType(attributes[key]);
  }
  return attributes;
};

const sanitizeBody = (req, res, next) => {
  const { id, _id, ...attributes } = req.body;
  //overwrite the body
  req.body = stripTags(attributes);
  console.log("Sanitized body:", req.body); //
  next();
};

module.exports = sanitizeBody;
