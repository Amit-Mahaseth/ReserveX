import { beforeEach, describe, expect, jest, test } from "@jest/globals";

const findOne = jest.fn();
jest.unstable_mockModule("../src/models/Transaction.model.js", () => ({
  default: { findOne },
}));

const { CreateTransaction } = await import(
  "../src/controllers/Transaction.controller.js"
);

function createResponse() {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe("CreateTransaction", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("rejects requests missing required transaction details", async () => {
    const res = createResponse();

    await CreateTransaction({ body: { amount: 10 } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "fromaccount, toaccount, amount and idempotencykey are required",
    });
    expect(findOne).not.toHaveBeenCalled();
  });

  test("returns the existing result for an already completed idempotent request", async () => {
    const existing = { status: "COMPLETED", _id: "transaction-1" };
    findOne
      .mockReturnValueOnce({})
      .mockReturnValueOnce({})
      .mockResolvedValueOnce(existing);
    const res = createResponse();

    await CreateTransaction(
      {
        body: {
          fromaccount: "account-1",
          toaccount: "account-2",
          amount: 10,
          idempotencykey: "request-1",
        },
      },
      res,
    );

    expect(findOne).toHaveBeenLastCalledWith({
      idompotencyKey: "request-1",
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Transaction already completed",
      transaction: existing,
    });
  });

  test("reports an already pending idempotent request", async () => {
    findOne
      .mockReturnValueOnce({})
      .mockReturnValueOnce({})
      .mockResolvedValueOnce({ status: "PENDING" });
    const res = createResponse();

    await CreateTransaction(
      {
        body: {
          fromaccount: "account-1",
          toaccount: "account-2",
          amount: 10,
          idempotencykey: "request-2",
        },
      },
      res,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Transaction is pending",
    });
  });

  test.each([
    ["FAILED", "Transaction has failed"],
    [
      "REVERSED",
      "Transaction has been reversed please retry the transaction again",
    ],
  ])("returns the existing %s transaction state", async (status, message) => {
    findOne
      .mockReturnValueOnce({})
      .mockReturnValueOnce({})
      .mockResolvedValueOnce({ status });
    const res = createResponse();

    await CreateTransaction(
      {
        body: {
          fromaccount: "account-1",
          toaccount: "account-2",
          amount: 10,
          idempotencykey: `request-${status.toLowerCase()}`,
        },
      },
      res,
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message });
  });
});
