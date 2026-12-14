import { describe, expect, it } from "vitest";
import { classifyServerError } from "../../src/lib/server/error-handler";

describe("classifyServerError", () => {
  it("should classify built-in error categories", () => {
    expect(classifyServerError(new Error("private")).errorType).toBe("Error");
    expect(classifyServerError(new TypeError("private")).errorType).toBe(
      "TypeError",
    );
    expect(classifyServerError(new RangeError("private")).errorType).toBe(
      "RangeError",
    );
    expect(classifyServerError(new ReferenceError("private")).errorType).toBe(
      "ReferenceError",
    );
  });

  it("should classify unknown subclasses and non-Error throws safely", () => {
    class PrivateFailure extends Error {}
    expect(classifyServerError(new PrivateFailure("secret")).errorType).toBe(
      "UnknownError",
    );
    expect(classifyServerError("secret")).toEqual({
      errorType: "NonError",
      errorCode: "UNKNOWN_ERROR",
    });
  });

  it("should use only approved safe codes", () => {
    expect(classifyServerError(new SyntaxError()).errorCode).toBe(
      "INTERNAL_ERROR",
    );
    expect(classifyServerError({ secret: true }).errorCode).toBe(
      "UNKNOWN_ERROR",
    );
  });

  it("should safely classify instance and constructor traps", () => {
    const trappedInstance = new Proxy(
      {},
      {
        getPrototypeOf() {
          throw new Error("prototype trap");
        },
      },
    );
    expect(classifyServerError(trappedInstance)).toEqual({
      errorType: "NonError",
      errorCode: "UNKNOWN_ERROR",
    });

    const trappedConstructor = new Proxy(new Error("private"), {
      get() {
        throw new Error("constructor trap");
      },
      getPrototypeOf() {
        throw new Error("prototype trap");
      },
    });
    expect(classifyServerError(trappedConstructor)).toEqual({
      errorType: "NonError",
      errorCode: "UNKNOWN_ERROR",
    });
  });
});
