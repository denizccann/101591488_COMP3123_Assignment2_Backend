const express = require("express");
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");
const userController = require("../controllers/userController");
const validate = require("../middleware/validate");

const router = express.Router();

// Limit login/signup attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later" },
});

router.post(
  "/signup",
  authLimiter,
  [
    body("username").trim().isLength({ min: 3 }).withMessage("Username must be at least 3 characters"),
    body("email").isEmail().withMessage("A valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  userController.signup
);

router.post(
  "/login",
  authLimiter,
  [
    body("password").notEmpty().withMessage("Password is required"),
    body().custom((value) => {
      if (!value.username && !value.email) {
        throw new Error("Username or email is required");
      }
      return true;
    }),
  ],
  validate,
  userController.login
);

module.exports = router;
