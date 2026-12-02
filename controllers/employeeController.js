const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Employee = require("../models/Employee");

// Escape text before using it inside a RegExp
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const removePicture = (picturePath) => {
  if (!picturePath) return;
  const filePath = path.join(__dirname, "..", picturePath);
  fs.unlink(filePath, () => {});
};

// GET /api/v1/emp/employees - only the logged in user's employees
exports.getEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({ user: req.user.id }).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/emp/employees/search?department=..&position=..
exports.searchEmployees = async (req, res, next) => {
  try {
    const { department, position } = req.query;

    if (!department && !position) {
      return res.status(400).json({ message: "Provide a department or position to search" });
    }

    const filter = { user: req.user.id };
    if (department) {
      filter.department = { $regex: escapeRegex(String(department)), $options: "i" };
    }
    if (position) {
      filter.position = { $regex: escapeRegex(String(position)), $options: "i" };
    }

    const employees = await Employee.find(filter).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/emp/employees/:eid
exports.getEmployeeById = async (req, res, next) => {
  try {
    const { eid } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eid)) {
      return res.status(400).json({ message: "Invalid employee id" });
    }

    const employee = await Employee.findOne({ _id: eid, user: req.user.id });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/emp/employees (multipart, profile_picture optional)
exports.createEmployee = async (req, res, next) => {
  try {
    const { first_name, last_name, email, position, salary, date_of_joining, department } = req.body;

    const employee = await Employee.create({
      first_name,
      last_name,
      email,
      position,
      salary,
      date_of_joining,
      department,
      profile_picture: req.file ? "/uploads/" + req.file.filename : "",
      user: req.user.id,
    });

    res.status(201).json({ message: "Employee created successfully", employee });
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/emp/employees/:eid (multipart, profile_picture optional)
exports.updateEmployee = async (req, res, next) => {
  try {
    const { eid } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eid)) {
      return res.status(400).json({ message: "Invalid employee id" });
    }

    const employee = await Employee.findOne({ _id: eid, user: req.user.id });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const { first_name, last_name, email, position, salary, date_of_joining, department } = req.body;
    employee.first_name = first_name;
    employee.last_name = last_name;
    employee.email = email;
    employee.position = position;
    employee.salary = salary;
    employee.date_of_joining = date_of_joining;
    employee.department = department;

    if (req.file) {
      removePicture(employee.profile_picture);
      employee.profile_picture = "/uploads/" + req.file.filename;
    }

    await employee.save();
    res.status(200).json({ message: "Employee updated successfully", employee });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/v1/emp/employees?eid=xxx
exports.deleteEmployee = async (req, res, next) => {
  try {
    const { eid } = req.query;
    if (!eid || !mongoose.Types.ObjectId.isValid(eid)) {
      return res.status(400).json({ message: "A valid employee id (eid) is required" });
    }

    const employee = await Employee.findOneAndDelete({ _id: eid, user: req.user.id });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    removePicture(employee.profile_picture);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
