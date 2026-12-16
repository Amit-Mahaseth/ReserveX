

import { body, validationResult } from "express-validator";

const validateTransaction = [
    body("fromaccount").isMongoId().withMessage("A valid fromaccount ID is required"),
    body("toaccount").isMongoId().withMessage("A valid toaccount ID is required"),
    body("amount")
        .custom((amount) => typeof amount === "number" && Number.isFinite(amount) && amount > 0)
        .withMessage("Amount must be a number greater than zero"),
    body("idempotencykey")
        .isString().withMessage("idempotencykey must be a string")
        .bail()
        .trim()
        .notEmpty().withMessage("idempotencykey is required"),
];

function validateRequest(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    return next();
}

export { validateTransaction, validateRequest };
