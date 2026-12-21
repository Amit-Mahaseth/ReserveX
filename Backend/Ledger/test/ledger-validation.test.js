import mongoose from "mongoose";
import { describe, expect, test } from "@jest/globals";
import LedgerModel from "../src/models/ledger.model.js";

describe("Ledger model validation", () => {
  test("accepts a ledger entry with valid required fields", async () => {
    const accountId = new mongoose.Types.ObjectId();
    const transactionId = new mongoose.Types.ObjectId();
    const entry = new LedgerModel({
      account: accountId,
      transaction: transactionId,
      amount: 125,
      type: "credit",
    });

    await expect(entry.validate()).resolves.toBeUndefined();
  });

  test("rejects missing required fields and unsupported entry types", async () => {
    const entry = new LedgerModel({ amount: 125, type: "transfer" });

    await expect(entry.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({
        account: expect.any(Error),
        transaction: expect.any(Error),
        type: expect.any(Error),
      }),
    });
  });
});
