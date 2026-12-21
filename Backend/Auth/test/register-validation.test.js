import { describe, expect, jest, test } from "@jest/globals";
import {
  validateRegister,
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

describe("Auth register validation", () => {
  test("accepts valid registration details and trims names and email", async () => {
    const req = {
      body: {
        fullName: { firstName: "  Ada ", lastName: " Lovelace  " },
        email: " ada@example.com ",
        password: "secure-password",
      },
    };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateRegister, req);
    validateRequest(req, res, next);

    expect(req.body.fullName).toEqual({
      firstName: "Ada",
      lastName: "Lovelace",
    });
    expect(req.body.email).toBe("ada@example.com");
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("rejects malformed registration details", async () => {
    const req = {
      body: {
        fullName: { firstName: " ", lastName: "Lovelace" },
        email: "not-an-email",
        password: "short",
      },
    };
    const res = createResponse();
    const next = jest.fn();

    await runRules(validateRegister, req);
    validateRequest(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].errors.map(({ msg }) => msg)).toEqual(
      expect.arrayContaining([
        "First name is required",
        "A valid email is required",
        "Password must be at least 6 characters long",
      ]),
    );
    expect(next).not.toHaveBeenCalled();
  });
});
