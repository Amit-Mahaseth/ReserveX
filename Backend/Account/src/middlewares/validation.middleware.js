

import { cookie, validationResult } from "express-validator";


function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    return next();
}
const validateAccountRequest = [
    cookie("token")
        .optional()
        .isJWT().withMessage("Authentication token must be a valid JWT"),
];




export { validateAccountRequest, validateRequest };
