import { createServerFn } from "@tanstack/react-start";

import { guestbookSubmissionSchema, rsvpSubmissionSchema } from "./wedding-validation";
import { listGuestbookEntries, saveGuestbookEntry, saveWeddingRsvp } from "./wedding.server";

export const getWeddingGuestbook = createServerFn({ method: "GET" }).handler(async () =>
  listGuestbookEntries(),
);

export const submitWeddingRsvp = createServerFn({ method: "POST" })
  .inputValidator((data) => rsvpSubmissionSchema.parse(data))
  .handler(async ({ data }) => saveWeddingRsvp(data));

export const submitGuestbookWish = createServerFn({ method: "POST" })
  .inputValidator((data) => guestbookSubmissionSchema.parse(data))
  .handler(async ({ data }) => saveGuestbookEntry(data));
