import { describe, expect, jest, test } from "@jest/globals";

const UserModel = { findById: jest.fn() };
jest.unstable_mockModule("../src/models/auth.model.js", () => ({
  default: UserModel,
}));

const { GetMe } = await import("../src/controllers/auth.controller.js");

function createResponse() {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe("GetMe", () => {
  test("returns the authenticated user without the password field", async () => {
    const user = { _id: "user-1", email: "ada@example.com" };
    const select = jest.fn().mockResolvedValue(user);
    UserModel.findById.mockReturnValue({ select });
    const res = createResponse();

    await GetMe({ user: { id: "user-1" } }, res);

    expect(UserModel.findById).toHaveBeenCalledWith("user-1");
    expect(select).toHaveBeenCalledWith("-password");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ user, success: true });
  });

  test("returns not found when the authenticated user no longer exists", async () => {
    UserModel.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });
    const res = createResponse();

    await GetMe({ user: { id: "missing-user" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "User not found",
      success: false,
    });
  });
});
