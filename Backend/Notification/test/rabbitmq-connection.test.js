import { beforeEach, describe, expect, jest, test } from "@jest/globals";

process.env.RABBITMQ_URI = "amqp://unit-test.invalid";

const createChannel = jest.fn();
const on = jest.fn();
const connection = { createChannel, on };
const connect = jest.fn();
const channel = { on: jest.fn() };

jest.unstable_mockModule("amqplib", () => ({
  default: { connect },
}));

const { default: ConnectToRabbitMQ } = await import(
  "../src/broker/rabbitmq.js"
);

describe("ConnectToRabbitMQ", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("connects using the configured URI and creates a channel", async () => {
    connect.mockResolvedValue(connection);
    createChannel.mockResolvedValue(channel);

    await ConnectToRabbitMQ();

    expect(connect).toHaveBeenCalledWith("amqp://unit-test.invalid");
    expect(createChannel).toHaveBeenCalledTimes(1);
    expect(on).toHaveBeenCalledWith("error", expect.any(Function));
    expect(on).toHaveBeenCalledWith("close", expect.any(Function));
    expect(channel.on).toHaveBeenCalledWith("error", expect.any(Function));
    expect(channel.on).toHaveBeenCalledWith("close", expect.any(Function));
  });

  test("logs and rethrows connection failures", async () => {
    const error = new Error("broker unavailable");
    connect.mockRejectedValue(error);
    jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(ConnectToRabbitMQ()).rejects.toBe(error);
    expect(console.error).toHaveBeenCalledWith(
      "RabbitMQ Connection Failed:",
      "broker unavailable",
    );
  });
});
