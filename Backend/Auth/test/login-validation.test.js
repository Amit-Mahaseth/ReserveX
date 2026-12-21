import { describe, expect, jest, test } from "@jest/globals";
import {
  validateLogin,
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

describe("Auth login validation", () => {
  test("accepts a valid email and non-empty password", async () => {
    const req = {
      body: { email: " person@example.com ", password: "pass" },
    };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateLogin, req);
    validateRequest(req, res, next);

    expect(req.body.email).toBe("person@example.com");
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("rejects an invalid email and an empty password", async () => {
    const req = { body: { email: "invalid-email", password: "" } };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateLogin, req);
    validateRequest(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].errors.map(({ msg }) => msg)).toEqual(
      expect.arrayContaining([
        "A valid email is required",
        "Password is required",
      ]),
    );
    expect(next).not.toHaveBeenCalled();
  });
});
