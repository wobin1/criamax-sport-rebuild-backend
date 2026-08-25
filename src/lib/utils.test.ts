import { describe, expect, it } from "vitest";
import { computeClockLabel, periodChipLabel, slugify } from "@/lib/utils";

describe("computeClockLabel", () => {
  const now = Date.parse("2026-07-26T15:30:00.000Z");

  it("returns HT and FT", () => {
    expect(computeClockLabel({ period: "half_time" }, now)).toBe("HT");
    expect(computeClockLabel({ period: "full_time" }, now)).toBe("FT");
  });

  it("computes first-half minute", () => {
    expect(
      computeClockLabel(
        {
          period: "first_half",
          period_started_at: "2026-07-26T15:07:00.000Z",
          period_base_minute: 0,
        },
        now
      )
    ).toBe("23′");
  });

  it("computes stoppage time", () => {
    expect(
      computeClockLabel(
        {
          period: "first_half",
          period_started_at: "2026-07-26T14:43:00.000Z",
          period_base_minute: 0,
        },
        now
      )
    ).toBe("45+2′");
  });
});

describe("periodChipLabel", () => {
  it("maps periods", () => {
    expect(periodChipLabel("first_half")).toBe("1H");
    expect(periodChipLabel("second_half")).toBe("2H");
    expect(periodChipLabel(null)).toBeNull();
  });
});

describe("slugify", () => {
  it("slugifies titles", () => {
    expect(slugify("Hello World!")).toBe("hello-world");
  });
});
