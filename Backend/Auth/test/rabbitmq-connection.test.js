import { beforeEach, describe, expect, jest, test } from "@jest/globals";

const config = { RABBITMQ_URI: "amqp://unit-test.invalid" };
const connect = jest.fn();

jest.unstable_mockModule("amqplib", () => ({
  default: { connect },
}));
jest.unstable_mockModule("../src/config/config.js", () => ({
  default: config,
}));

const { default: ConnectToRabbitMQ } = await import(
  "../src/broker/rabbitmq.js"
);

describe("ConnectToRabbitMQ", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    config.RABBITMQ_URI = "amqp://unit-test.invalid";
  });

  test("logs and rethrows broker connection failures", async () => {
    const error = new Error("broker unavailable");
    connect.mockRejectedValue(error);
    jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(ConnectToRabbitMQ()).rejects.toBe(error);
    expect(console.error).toHaveBeenCalledWith(
      "RabbitMQ Connection Failed:",
      "broker unavailable",
    );
  });

  test("reports a missing RabbitMQ URI clearly", async () => {
    config.RABBITMQ_URI = undefined;
    jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(ConnectToRabbitMQ()).rejects.toThrow(
      "RABBITMQ_URI is not defined in environment variables",
    );
    expect(connect).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      "RabbitMQ Connection Failed:",
      "RABBITMQ_URI is not defined in environment variables",
    );
  });
});
