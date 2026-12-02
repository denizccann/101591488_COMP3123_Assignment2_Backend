const express = require("express");
const { body } = require("express-validator");
const employeeController = require("../controllers/employeeController");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const validate = require("../middleware/validate");

const router = express.Router();

// All employee routes need a valid token
router.use(auth);

const employeeRules = [
  body("first_name").trim().notEmpty().withMessage("First name is required"),
  body("last_name").trim().notEmpty().withMessage("Last name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("position").trim().notEmpty().withMessage("Position is required"),
  body("salary").isFloat({ gt: 0 }).withMessage("Salary must be a positive number"),
  body("date_of_joining").isISO8601().withMessage("Date of joining must be a valid date"),
  body("department").trim().notEmpty().withMessage("Department is required"),
];

router.get("/employees", employeeController.getEmployees);

// Search route must come before /employees/:eid
router.get("/employees/search", employeeController.searchEmployees);

router.get("/employees/:eid", employeeController.getEmployeeById);

router.post(
  "/employees",
  upload.single("profile_picture"),
  employeeRules,
  validate,
  employeeController.createEmployee
);

router.put(
  "/employees/:eid",
  upload.single("profile_picture"),
  employeeRules,
  validate,
  employeeController.updateEmployee
);

router.delete("/employees", employeeController.deleteEmployee);

module.exports = router;
