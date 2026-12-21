import { describe, expect, jest, test } from "@jest/globals";
import { logoutUser } from "../src/controllers/auth.controller.js";

describe("logoutUser", () => {
  test("clears the authentication cookie and confirms logout", async () => {
    const res = {
      clearCookie: jest.fn(),
      status: jest.fn(),
      json: jest.fn(),
    };
    res.status.mockReturnValue(res);

    await logoutUser({}, res);

    expect(res.clearCookie).toHaveBeenCalledWith("token");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "User logged out successfully",
      success: true,
    });
  });
});
