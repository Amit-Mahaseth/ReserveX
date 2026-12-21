import { beforeEach, describe, expect, jest, test } from "@jest/globals";

process.env.JWT_SECRET = "test-jwt-secret";

const save = jest.fn();
const UserModel = jest.fn(function (userData) {
  Object.assign(this, userData, {
    _id: "user-1",
    profileImage: "profile.png",
    save,
  });
});
UserModel.findOne = jest.fn();

const sign = jest.fn(() => "signed-token");

jest.unstable_mockModule("../src/models/auth.model.js", () => ({
  default: UserModel,
}));
jest.unstable_mockModule("jsonwebtoken", () => ({
  default: { sign },
}));

const { registerUser } = await import("../src/controllers/auth.controller.js");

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

describe("registerUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("creates a user, issues a token, and returns the new user's details", async () => {
    UserModel.findOne.mockResolvedValue(null);
    save.mockResolvedValue(undefined);
    const req = {
      body: {
        fullName: { firstName: "Ada", lastName: "Lovelace" },
        email: "ada@example.com",
        password: "secure-password",
      },
    };
    const res = createResponse();

    await registerUser(req, res);

    expect(UserModel.findOne).toHaveBeenCalledWith({ email: "ada@example.com" });
    expect(save).toHaveBeenCalledTimes(1);
    expect(sign).toHaveBeenCalledWith(
      {
        id: "user-1",
        email: "ada@example.com",
        fullName: { firstName: "Ada", lastName: "Lovelace" },
      },
      "test-jwt-secret",
      { expiresIn: "1d" },
    );
    expect(res.cookie).toHaveBeenCalledWith("token", "signed-token", {
      httpOnly: true,
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "User registered successfully",
      user: {
        id: "user-1",
        fullName: { firstName: "Ada", lastName: "Lovelace" },
        email: "ada@example.com",
        profileImage: "profile.png",
      },
      success: true,
    });
  });

  test("rejects an email that already has an account", async () => {
    UserModel.findOne.mockResolvedValue({ _id: "existing-user" });
    const res = createResponse();

    await registerUser(
      {
        body: {
          fullName: { firstName: "Ada", lastName: "Lovelace" },
          email: "ada@example.com",
          password: "secure-password",
        },
      },
      res,
    );

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      message: "Email already exists",
      success: false,
    });
    expect(save).not.toHaveBeenCalled();
  });
});
