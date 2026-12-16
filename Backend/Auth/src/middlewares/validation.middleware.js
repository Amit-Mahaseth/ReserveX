

import { body, validationResult } from "express-validator";

const validateRegister = [
    body("fullName").isObject().withMessage("fullName must be an object"),
    body("fullName.firstName")
        .isString().withMessage("First name must be a string")
        .bail()
        .trim()
        .notEmpty().withMessage("First name is required"),
    body("fullName.lastName")
        .isString().withMessage("Last name must be a string")
        .bail()
        .trim()
        .notEmpty().withMessage("Last name is required"),
    body("email")
        .isString().withMessage("Email must be a string")
        .bail()
        .trim()
        .isEmail().withMessage("A valid email is required"),
    body("password")
        .isString().withMessage("Password must be a string")
        .bail()
        .isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
];

const validateLogin = [
    body("email")
        .isString().withMessage("Email must be a string")
        .bail()
        .trim()
        .isEmail().withMessage("A valid email is required"),
    body("password")
        .isString().withMessage("Password must be a string")
        .bail()
        .notEmpty().withMessage("Password is required"),
];

function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    return next();
}

export { validateRegister, validateLogin, validateRequest };
