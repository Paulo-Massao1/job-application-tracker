import { z } from "zod";

// The four states an application can be in.
export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"] as const;
export type ApplicationStatus = (typeof STATUSES)[number];

// Dates are always plain YYYY-MM-DD strings, never Date objects.
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
// Money is kept as a digits-only string and compared with Number().
const DIGITS_PATTERN = /^\d+$/;

/** Today as a local YYYY-MM-DD string, so comparisons stay string based. */
export function todayAsString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export const applicationSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, { message: "Please enter the company name." }),

    jobTitle: z
      .string()
      .trim()
      .min(1, { message: "Please enter the job title you applied for." }),

    location: z
      .string()
      .trim()
      .min(1, { message: "Please enter the location, for example Calgary, AB." }),

    dateApplied: z
      .string()
      .trim()
      .regex(DATE_PATTERN, {
        message: "Enter the date you applied as YYYY-MM-DD, for example 2026-01-15.",
      }),

    status: z
      .enum(STATUSES, { message: "Pick one of the four statuses." })
      .default("Applied"),

    salaryMin: z
      .string()
      .trim()
      .regex(DIGITS_PATTERN, {
        message: "Minimum salary must be digits only, with no commas or symbols.",
      })
      .or(z.literal("")),

    salaryMax: z
      .string()
      .trim()
      .regex(DIGITS_PATTERN, {
        message: "Maximum salary must be digits only, with no commas or symbols.",
      })
      .or(z.literal("")),

    interviewDate: z
      .string()
      .trim()
      .regex(DATE_PATTERN, {
        message: "Enter the interview date as YYYY-MM-DD, for example 2026-02-03.",
      })
      .or(z.literal("")),

    offerAmount: z
      .string()
      .trim()
      .regex(DIGITS_PATTERN, {
        message: "Offer amount must be digits only, with no commas or symbols.",
      })
      .or(z.literal("")),

    contactEmail: z
      .string()
      .trim()
      .email({ message: "Enter a valid email address, for example recruiter@company.com." })
      .or(z.literal("")),

    notes: z
      .string()
      .max(500, { message: "Notes are limited to 500 characters." }),
  })
  // a) The date applied cannot be in the future.
  .refine(
    (data) => {
      // A malformed date is already reported by the field rule.
      if (!DATE_PATTERN.test(data.dateApplied)) return true;
      return data.dateApplied <= todayAsString();
    },
    {
      message: "You cannot apply in the future. Pick today or an earlier date.",
      path: ["dateApplied"],
    }
  )
  // b) When both salaries are filled in, the maximum cannot be below the minimum.
  .refine(
    (data) => {
      if (data.salaryMin === "" || data.salaryMax === "") return true;
      if (!DIGITS_PATTERN.test(data.salaryMin) || !DIGITS_PATTERN.test(data.salaryMax)) return true;
      return Number(data.salaryMax) >= Number(data.salaryMin);
    },
    {
      message: "Maximum salary must be the same as or higher than the minimum salary.",
      path: ["salaryMax"],
    }
  )
  // c) An application at the Interview stage needs an interview date.
  .refine((data) => data.status !== "Interview" || data.interviewDate !== "", {
    message: "Add the interview date before saving this as an Interview.",
    path: ["interviewDate"],
  })
  // d) The interview cannot happen before the application was sent.
  .refine(
    (data) => {
      if (data.interviewDate === "") return true;
      if (!DATE_PATTERN.test(data.interviewDate) || !DATE_PATTERN.test(data.dateApplied)) return true;
      return data.interviewDate >= data.dateApplied;
    },
    {
      message: "The interview date cannot be earlier than the date you applied.",
      path: ["interviewDate"],
    }
  )
  // e) An Offer needs an offer amount, written as a whole number.
  .refine((data) => data.status !== "Offer" || DIGITS_PATTERN.test(data.offerAmount), {
    message:
      "Add the offer amount as a whole number, for example 85000, before saving this as an Offer.",
    path: ["offerAmount"],
  })
  // f) Anything that is not an Offer must not carry an offer amount.
  .refine((data) => data.status === "Offer" || data.offerAmount === "", {
    message: "Clear the offer amount — it only applies once the status is Offer.",
    path: ["offerAmount"],
  });

/**
 * What the form holds while it is being filled in. Status is optional here
 * because the schema supplies the "Applied" default on parse.
 */
export type ApplicationFormInput = z.input<typeof applicationSchema>;

/** A validated application, every value held as a string. */
export type ApplicationFormValues = z.output<typeof applicationSchema>;

/** A saved application: the form values plus the generated id. */
export type Application = ApplicationFormValues & { id: string };

/** A blank form, used when adding a new application. */
export function createEmptyApplicationForm(): ApplicationFormValues {
  return {
    company: "",
    jobTitle: "",
    location: "",
    dateApplied: todayAsString(),
    status: "Applied",
    salaryMin: "",
    salaryMax: "",
    interviewDate: "",
    offerAmount: "",
    contactEmail: "",
    notes: "",
  };
}
