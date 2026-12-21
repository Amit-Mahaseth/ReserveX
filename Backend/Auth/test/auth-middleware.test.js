import { describe, expect, jest, test } from "@jest/globals";

process.env.JWT_SECRET = "test-jwt-secret";

const UserModel = { findById: jest.fn() };
const verify = jest.fn();
jest.unstable_mockModule("../src/models/auth.model.js", () => ({
  default: UserModel,
}));
jest.unstable_mockModule("jsonwebtoken", () => ({
  default: { verify },
}));

const { authenticateToken } = await import("../src/middlewares/auth.middleware.js");

function createResponse() {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe("authenticateToken", () => {
  test("rejects requests without an authentication cookie", async () => {
    const res = createResponse();
    const next = jest.fn();

    await authenticateToken({ cookies: {} }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    expect(next).not.toHaveBeenCalled();
  });

  test("loads the token's user and continues", async () => {
    const user = { _id: "user-1" };
    verify.mockReturnValue({ id: "user-1" });
    UserModel.findById.mockResolvedValue(user);
    const req = { cookies: { token: "valid-token" } };
    const res = createResponse();
    const next = jest.fn();

    await authenticateToken(req, res, next);

    expect(verify).toHaveBeenCalledWith("valid-token", "test-jwt-secret");
    expect(UserModel.findById).toHaveBeenCalledWith("user-1");
    expect(req.user).toBe(user);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
