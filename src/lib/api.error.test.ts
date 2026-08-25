import { describe, expect, it } from "vitest";
import {
  ApiError,
  apiErrorFromBody,
  errorMessage,
} from "@/lib/api";

describe("errorMessage", () => {
  it("prefers ApiError message", () => {
    expect(errorMessage(new ApiError("Nope", 400, "Nope"))).toBe("Nope");
  });

  it("falls back for unknown values", () => {
    expect(errorMessage(null, "fallback")).toBe("fallback");
  });
});

describe("apiErrorFromBody", () => {
  it("reads string detail", () => {
    const err = apiErrorFromBody({ detail: "Invalid fixture" }, 400);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(err.message).toBe("Invalid fixture");
    expect(err.detail).toBe("Invalid fixture");
  });

  it("prefers problem+json message field", () => {
    const err = apiErrorFromBody(
      { title: "Bad Request", message: "Email required", detail: "x" },
      400
    );
    expect(err.message).toBe("Email required");
  });

  it("joins FastAPI validation arrays", () => {
    const err = apiErrorFromBody(
      {
        detail: [
          { msg: "field required", loc: ["body", "email"] },
          { msg: "too short", loc: ["body", "password"] },
        ],
      },
      422
    );
    expect(err.message).toContain("field required");
    expect(err.message).toContain("too short");
  });

  it("keeps structured policy detail objects", () => {
    const detail = {
      type: "policy_decision",
      level: "block",
      code: "events_after_ft",
      message: "Match is finished",
      can_override: true,
    };
    const err = apiErrorFromBody({ detail, message: detail.message }, 409);
    expect(err.message).toBe("Match is finished");
    expect(err.detail).toEqual(detail);
  });

  it("reconstructs flattened policy_decision payloads", () => {
    const err = apiErrorFromBody(
      {
        type: "policy_decision",
        level: "warn",
        code: "second_yellow",
        message: "Acknowledge second yellow",
        can_override: false,
        detail: "Acknowledge second yellow",
      },
      409
    );
    expect(err.detail).toMatchObject({
      type: "policy_decision",
      code: "second_yellow",
      can_override: false,
    });
  });
});
