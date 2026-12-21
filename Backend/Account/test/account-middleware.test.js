import { describe, expect, jest, test } from "@jest/globals";

process.env.JWT_SECRET = "test-jwt-secret";

const verify = jest.fn();
jest.unstable_mockModule("jsonwebtoken", () => ({
  default: { verify },
}));

const { accountMiddleware } = await import("../src/middlewares/account.middleware.js");

function createResponse() {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe("accountMiddleware", () => {
  test("rejects requests without a token cookie", async () => {
    const res = createResponse();
    const next = jest.fn();

    await accountMiddleware({ cookies: {} }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    expect(next).not.toHaveBeenCalled();
  });

  test("attaches the verified account owner to the request", async () => {
    const decoded = { id: "user-1" };
    verify.mockReturnValue(decoded);
    const req = { cookies: { token: "valid-token" } };
    const res = createResponse();
    const next = jest.fn();

    await accountMiddleware(req, res, next);

    expect(verify).toHaveBeenCalledWith("valid-token", "test-jwt-secret");
    expect(req.user).toBe(decoded);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
