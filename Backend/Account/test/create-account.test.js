import { describe, expect, jest, test } from "@jest/globals";

const create = jest.fn();
jest.unstable_mockModule("../src/models/account.model.js", () => ({
  default: { create },
}));

const { default: AccountController } = await import(
  "../src/controllers/account.controller.js"
);

function createResponse() {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe("createAccount", () => {
  test("creates an account for the authenticated user", async () => {
    const account = { _id: "account-1", userId: "user-1" };
    create.mockResolvedValue(account);
    const res = createResponse();

    await AccountController.createAccount({ user: { id: "user-1" } }, res);

    expect(create).toHaveBeenCalledWith({ userId: "user-1" });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "Account created successfully",
      account,
    });
  });

  test("returns an error when account creation fails", async () => {
    create.mockRejectedValue(new Error("database unavailable"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await AccountController.createAccount({ user: { id: "user-1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal server error",
    });
  });
});
