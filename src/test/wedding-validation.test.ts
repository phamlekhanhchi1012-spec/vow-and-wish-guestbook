import { describe, expect, it } from "vitest";

import { guestbookSubmissionSchema, rsvpSubmissionSchema } from "@/lib/wedding-validation";

describe("wedding form validation", () => {
  it("trims a valid RSVP name and accepts a bounded guest count", () => {
    const result = rsvpSubmissionSchema.safeParse({
      fullName: "  Mai Nguyen  ",
      attending: true,
      guestCount: 2,
      notes: "",
      website: "",
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.fullName).toBe("Mai Nguyen");
  });

  it("rejects an RSVP guest count above the stated maximum", () => {
    expect(
      rsvpSubmissionSchema.safeParse({
        fullName: "Mai Nguyen",
        attending: true,
        guestCount: 11,
        notes: "",
        website: "",
      }).success,
    ).toBe(false);
  });

  it("rejects a guestbook wish without a message", () => {
    expect(
      guestbookSubmissionSchema.safeParse({
        guestName: "Mai Nguyen",
        message: "   ",
        website: "",
      }).success,
    ).toBe(false);
  });
});
