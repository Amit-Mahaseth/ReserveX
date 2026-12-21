import { describe, expect, jest, test } from "@jest/globals";
import {
  validateRequest,
  validateTransaction,
} from "../src/middlewares/validation.middleware.js";

async function runRules(rules, req) {
  for (const rule of rules) {
    await rule.run(req);
  }
}

function createResponse() {
  const res = {
    status: jest.fn(),
    json: jest.fn(),
  };
  res.status.mockReturnValue(res);
  return res;
}

describe("Create-transaction request validation", () => {
  test("accepts valid account IDs, positive amounts, and idempotency keys", async () => {
    const req = {
      body: {
        fromaccount: "507f1f77bcf86cd799439011",
        toaccount: "507f191e810c19729de860ea",
        amount: 25.5,
        idempotencykey: "  request-123  ",
      },
    };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateTransaction, req);
    validateRequest(req, res, next);

    expect(req.body.idempotencykey).toBe("request-123");
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("rejects invalid IDs, non-positive amounts, and empty idempotency keys", async () => {
    const req = {
      body: {
        fromaccount: "invalid",
        toaccount: "also-invalid",
        amount: 0,
        idempotencykey: "   ",
      },
    };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateTransaction, req);
    validateRequest(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].errors.map(({ msg }) => msg)).toEqual(
      expect.arrayContaining([
        "A valid fromaccount ID is required",
        "A valid toaccount ID is required",
        "Amount must be a number greater than zero",
        "idempotencykey is required",
      ]),
    );
    expect(next).not.toHaveBeenCalled();
  });
});
