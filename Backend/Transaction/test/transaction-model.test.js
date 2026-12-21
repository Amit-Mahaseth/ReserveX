import mongoose from "mongoose";
import { describe, expect, test } from "@jest/globals";
import TransactionModel from "../src/models/Transaction.model.js";

describe("Transaction model", () => {
  test("defaults valid transactions to pending", async () => {
    const transaction = new TransactionModel({
      fromAccount: new mongoose.Types.ObjectId(),
      toAccount: new mongoose.Types.ObjectId(),
      amount: 25,
      idompotencyKey: "request-1",
    });

    expect(transaction.status).toBe("PENDING");
    await expect(transaction.validate()).resolves.toBeUndefined();
  });

  test("rejects invalid statuses and negative amounts", async () => {
    const transaction = new TransactionModel({
      fromAccount: new mongoose.Types.ObjectId(),
      toAccount: new mongoose.Types.ObjectId(),
      amount: -1,
      status: "UNKNOWN",
      idompotencyKey: "request-2",
    });
    await expect(transaction.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({
        amount: expect.any(Error),
        status: expect.any(Error),
      }),
    });
  });
});
