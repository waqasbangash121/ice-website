export const reportProblemPath = "/report-a-problem/";
export const reportFormId = "report-form";

// The 057 source only supplies these exact option labels.
export const reportProblemReasons = [
  "Missed or incomplete areas during service",
  "Cleaning did not meet expected standard",
  "Damage or breakage during cleaning",
  "Pricing or billing concern",
  "Staff behaviour or professionalism issue",
  "Other",
] as const;

// Page 057 mentions these categories, but supplies no exact option labels.
export const reportSuggestedReasons = [
  "Cleaner arrived late",
  "Non-urgent health or safety concern",
] as const;

export const reportPhotoMaxBytes = 20_000_000;

export function reportPhotoError(files: Iterable<Pick<File, "type" | "size">>): string | undefined {
  for (const file of files) {
    if (!file.type.startsWith("image/") || file.size <= 0) return "Choose image files that are not empty.";
    if (file.size > reportPhotoMaxBytes) return "Choose photos that are 20 MB or less per file.";
  }
}
