import AsyncStorage from "@react-native-async-storage/async-storage";

import { STATUSES, type Application, type ApplicationStatus } from "../schemas/applicationSchema";

const STORAGE_KEY = "job-application-tracker.applications";

/** Reads a string field from unknown stored data, falling back to "". */
function readString(source: Record<string, unknown>, key: string): string {
  const value = source[key];
  return typeof value === "string" ? value : "";
}

/**
 * Turns one unknown stored entry into an Application.
 * Returns null when the entry is too damaged to show.
 */
function parseStoredApplication(entry: unknown): Application | null {
  if (typeof entry !== "object" || entry === null) return null;
  const source = entry as Record<string, unknown>;

  const id = readString(source, "id");
  if (id === "") return null;

  const storedStatus = readString(source, "status");
  const status = (STATUSES as readonly string[]).includes(storedStatus)
    ? (storedStatus as ApplicationStatus)
    : "Applied";

  return {
    id,
    company: readString(source, "company"),
    jobTitle: readString(source, "jobTitle"),
    location: readString(source, "location"),
    dateApplied: readString(source, "dateApplied"),
    status,
    salaryMin: readString(source, "salaryMin"),
    salaryMax: readString(source, "salaryMax"),
    interviewDate: readString(source, "interviewDate"),
    offerAmount: readString(source, "offerAmount"),
    contactEmail: readString(source, "contactEmail"),
    notes: readString(source, "notes"),
  };
}

/**
 * Loads the saved applications.
 * On a first launch, or if the stored value is missing or unreadable,
 * this resolves to an empty list instead of throwing.
 */
export async function loadApplications(): Promise<Application[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(parseStoredApplication)
      .filter((application): application is Application => application !== null);
  } catch (error) {
    console.warn("Could not read the saved applications, starting empty.", error);
    return [];
  }
}

/** Writes the whole list back to the device. */
export async function saveApplications(applications: Application[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch (error) {
    console.warn("Could not save the applications.", error);
  }
}
