import { beforeEach, describe, expect, jest, test } from "@jest/globals";

process.env.JWT_SECRET = "test-jwt-secret";

const select = jest.fn();
const UserModel = { findOne: jest.fn() };
const sign = jest.fn(() => "signed-token");

jest.unstable_mockModule("../src/models/auth.model.js", () => ({
  default: UserModel,
}));
jest.unstable_mockModule("jsonwebtoken", () => ({
  default: { sign },
}));

const { loginUser } = await import("../src/controllers/auth.controller.js");

function createResponse() {
  const res = {
    cookie: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
  };
  res.cookie.mockReturnValue(res);
  res.status.mockReturnValue(res);
  return res;
}

describe("loginUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    UserModel.findOne.mockReturnValue({ select });
  });

  test("authenticates a matching password and returns a token", async () => {
    const user = {
      _id: "user-1",
      fullName: { firstName: "Ada", lastName: "Lovelace" },
      email: "ada@example.com",
      profileImage: "profile.png",
      comparePassword: jest.fn().mockResolvedValue(true),
    };
    select.mockResolvedValue(user);
    const res = createResponse();

    await loginUser(
      { body: { email: "ada@example.com", password: "correct-password" } },
      res,
    );

    expect(UserModel.findOne).toHaveBeenCalledWith({ email: "ada@example.com" });
    expect(select).toHaveBeenCalledWith("+password");
    expect(user.comparePassword).toHaveBeenCalledWith("correct-password");
    expect(res.cookie).toHaveBeenCalledWith("token", "signed-token", {
      httpOnly: true,
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0]).toMatchObject({
      user: {
        id: "user-1",
        email: "ada@example.com",
        fullName: { firstName: "Ada", lastName: "Lovelace" },
      },
      success: true,
    });
  });

  test("rejects unknown users and incorrect passwords", async () => {
    const res = createResponse();
    select.mockResolvedValueOnce(null);

    await loginUser(
      { body: { email: "unknown@example.com", password: "secret" } },
      res,
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid email or password",
      success: false,
    });

    jest.clearAllMocks();
    UserModel.findOne.mockReturnValue({ select });
    select.mockResolvedValueOnce({
      comparePassword: jest.fn().mockResolvedValue(false),
    });
    const wrongPasswordRes = createResponse();

    await loginUser(
      { body: { email: "ada@example.com", password: "wrong-password" } },
      wrongPasswordRes,
    );

    expect(wrongPasswordRes.status).toHaveBeenCalledWith(401);
    expect(wrongPasswordRes.json).toHaveBeenCalledWith({
      message: "Invalid email or password",
      success: false,
    });
  });
});
