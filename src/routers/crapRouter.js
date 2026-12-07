const express = require("express");
const router = express.Router();
const crapController = require("../controllers/crapController");
const { uploadImages, handleMulterErrors } = require('../middleware/fileUpload');

//put mine before /:id in case being treated as id
router.get("/mine", crapController.getMyCrap);
router.post("/shit", crapController.createShit);
router.get("/", crapController.getAllCraps);
router.get("/:id", crapController.getOneCrap);
router.post("/", uploadImages, handleMulterErrors, crapController.createCrap);
router.put("/:id", uploadImages, handleMulterErrors, crapController.replaceCrap);
router.patch("/:id", crapController.updateCrap);
router.delete("/:id", crapController.removeCrap);
router.post("/:id/interested", crapController.addInterested);
router.post("/:id/suggest", crapController.addSuggest);
router.post("/:id/agree", crapController.setAgree);
router.post("/:id/disagree", crapController.setDisagree);
router.post("/:id/reset", crapController.resetCrap);
router.post("/:id/flush", crapController.flushCrap);

module.exports = router;
