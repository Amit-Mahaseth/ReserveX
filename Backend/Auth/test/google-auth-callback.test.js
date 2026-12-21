import { beforeEach, describe, expect, jest, test } from "@jest/globals";

process.env.JWT_SECRET = "test-jwt-secret";
process.env.FRONTEND_URL = "https://frontend.example";

const UserModel = {
  findOne: jest.fn(),
  create: jest.fn(),
};
const sign = jest.fn(() => "signed-token");

jest.unstable_mockModule("../src/models/auth.model.js", () => ({
  default: UserModel,
}));
jest.unstable_mockModule("jsonwebtoken", () => ({
  default: { sign },
}));

const { GoogleAuthCallback } = await import("../src/controllers/auth.controller.js");

function createResponse() {
  const res = {
    cookie: jest.fn(),
    redirect: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
  };
  res.cookie.mockReturnValue(res);
  res.status.mockReturnValue(res);
  return res;
}

describe("GoogleAuthCallback", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("redirects unauthenticated Google callbacks", async () => {
    const res = createResponse();

    await GoogleAuthCallback({ user: null }, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Authentication failed",
      success: false,
    });
  });

  test.each([
    [{ id: "google-1", emails: [] }, "Google Account Did not Provide an Email Address"],
    [
      { emails: [{ value: "ada@example.com" }] },
      "Google Account Did not Provide an ID",
    ],
  ])("rejects invalid Google identity data", async (user, message) => {
    const res = createResponse();

    await GoogleAuthCallback({ user }, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message, success: false });
    expect(UserModel.findOne).not.toHaveBeenCalled();
  });

  test("creates a user, sets a token, and redirects for a new Google profile", async () => {
    const user = {
      id: "google-1",
      emails: [{ value: "ada@example.com" }],
      name: { givenName: "Ada", familyName: "Lovelace" },
      photos: [{ value: "profile.png" }],
    };
    const newUser = {
      _id: "user-1",
      email: "ada@example.com",
      fullName: { firstName: "Ada", lastName: "Lovelace" },
    };
    UserModel.findOne.mockResolvedValue(null);
    UserModel.create.mockResolvedValue(newUser);
    const res = createResponse();

    await GoogleAuthCallback({ user }, res);

    expect(UserModel.findOne).toHaveBeenCalledWith({
      $or: [{ email: "ada@example.com" }, { googleid: "google-1" }],
    });
    expect(UserModel.create).toHaveBeenCalledWith({
      googleid: "google-1",
      email: "ada@example.com",
      fullName: { firstName: "Ada", lastName: "Lovelace" },
      profileImage: "profile.png",
    });
    expect(res.cookie).toHaveBeenCalledWith("token", "signed-token", {
      httpOnly: true,
    });
    expect(res.redirect).toHaveBeenCalledWith("https://frontend.example");
  });

  test("redirects an existing Google user without creating another account", async () => {
    const existingUser = {
      _id: "user-1",
      email: "ada@example.com",
      fullName: { firstName: "Ada", lastName: "Lovelace" },
    };
    UserModel.findOne.mockResolvedValue(existingUser);
    const res = createResponse();

    await GoogleAuthCallback(
      {
        user: {
          id: "google-1",
          emails: [{ value: "ada@example.com" }],
        },
      },
      res,
    );

    expect(UserModel.create).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith("https://frontend.example");
  });
});
