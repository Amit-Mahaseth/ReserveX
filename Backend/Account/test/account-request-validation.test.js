import { describe, expect, jest, test } from "@jest/globals";
import {
  validateAccountRequest,
  validateRequest,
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

describe("Create-account request validation", () => {
  test("allows requests without an optional token cookie", async () => {
    const req = { cookies: {} };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateAccountRequest, req);
    validateRequest(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("rejects a malformed token cookie", async () => {
    const req = { cookies: { token: "not-a-jwt" } };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateAccountRequest, req);
    validateRequest(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          msg: "Authentication token must be a valid JWT",
        }),
      ]),
    );
    expect(next).not.toHaveBeenCalled();
  });
});
