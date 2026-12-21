import mongoose from "mongoose";
import { describe, expect, test } from "@jest/globals";
import LedgerModel from "../src/models/ledger.model.js";

describe("Ledger immutability", () => {
  test("rejects attempts to update ledger entries", async () => {
    await expect(
      LedgerModel.updateOne(
        { _id: new mongoose.Types.ObjectId() },
        { $set: { amount: 999 } },
      ).exec(),
    ).rejects.toThrow("Ledger entries cannot be modified or deleted");
  });

  test("rejects attempts to delete ledger entries", async () => {
    await expect(
      LedgerModel.deleteOne({ _id: new mongoose.Types.ObjectId() }).exec(),
    ).rejects.toThrow("Ledger entries cannot be modified or deleted");
  });
});
