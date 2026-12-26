import { z } from "zod";

export const rsvpSubmissionSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your name.").max(120, "Please keep your name under 120 characters."),
  attending: z.boolean({ error: "Please let us know if you can join us." }),
  guestCount: z.number().int("Please choose a whole number of guests.").min(1, "At least one guest is required.").max(10, "Please contact the couple if you need more than 10 places."),
  notes: z.string().trim().max(1000, "Please keep your note under 1,000 characters."),
  website: z.string().max(120).default(""),
});

export const guestbookSubmissionSchema = z.object({
  guestName: z.string().trim().min(1, "Please enter your name.").max(120, "Please keep your name under 120 characters."),
  message: z.string().trim().min(1, "Please write a wish before sending.").max(600, "Please keep your wish under 600 characters."),
  website: z.string().max(120).default(""),
});

export type RsvpSubmission = z.output<typeof rsvpSubmissionSchema>;
export type GuestbookSubmission = z.output<typeof guestbookSubmissionSchema>;
