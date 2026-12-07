const TokenService = require("../services/token");
const { UnauthorizedError } = require("./errors");

const isAuthenticated = (req, res, next) => {
  const rawToken = req.headers.authorization;

  if (!rawToken) throw new UnauthorizedError("Unauthorized");
  const token = rawToken.replace("Bearer ", "");
  //console.log("token", token);
  const user = TokenService.verify(token);
  req.user = user;
  next();
};

module.exports = isAuthenticated;
