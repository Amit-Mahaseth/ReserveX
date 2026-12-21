import mongoose from "mongoose";
import { describe, expect, test } from "@jest/globals";
import AccountModel from "../src/models/account.model.js";

describe("Account model", () => {
  test("defaults new accounts to active INR accounts", async () => {
    const account = new AccountModel({
      userId: new mongoose.Types.ObjectId(),
    });

    expect(account.status).toBe("ACTIVE");
    expect(account.currency).toBe("INR");
    await expect(account.validate()).resolves.toBeUndefined();
  });

  test("rejects account statuses outside the supported values", async () => {
    const account = new AccountModel({
      userId: new mongoose.Types.ObjectId(),
      status: "UNKNOWN",
    });

    await expect(account.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({ status: expect.any(Error) }),
    });
  });
});
