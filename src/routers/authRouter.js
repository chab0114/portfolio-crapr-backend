require("dotenv-flow").config({ path: "../../" });
//read the jwt re_direct url form .env
const { Router } = require("express");
const passport = require("passport");

const authController = require("../controllers/authController");

const authRouter = Router();

authRouter.get("/google", (req, res, next) => {
  const { redirect_url } = req.query;
  //const redirect_url = process.env.JWT_REDIRECT_URI || "no-jwt-redirect-url";
  let state;
  if (redirect_url) {
    state = Buffer.from(JSON.stringify({ redirect_url })).toString("base64");
  } else {
    console.error("redirect_url no found", redirect_url);
  }
  //console.log("r", redirect_url, state);
  // send user to google auth page
  passport.authenticate("google", { scope: ["profile"], state })(
    req,
    res,
    next
  );
});

authRouter.get(
  "/google/callback",

  passport.authenticate("google", {
    scope: ["profile"],
    failureRedirect: "/login",
    session: false,
  }),
  authController.callback
);

module.exports = authRouter;
