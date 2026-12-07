const tokenService = require("../services/token");

const callback = (req, res, next) => {
  try {
    const { state } = req.query;
    //console.log("state", state);

    // decode the state property if it exists
    const { redirect_url } = state
      ? JSON.parse(Buffer.from(state, "base64").toString())
      : {};
    // console.log("token from google", req.user);

    const token = tokenService.sign(req.user);
    // console.log("redirect_url", redirect_url);

    if (redirect_url) {
      res.redirect(`${redirect_url}?token=${token}`);
      return;
    }
    res.redirect(`/?token=${token}`);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  callback,
};
