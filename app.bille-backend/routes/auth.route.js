const express = require("express");
const { login, loginConfirm } = require("../controllers/authController");

const router = express.Router();

router.post("/login", login);
router.post("/login-confirm", loginConfirm);

module.exports = router;
