import { z } from "zod";

// Shared by the contact form (browser) and the server function that stores the enquiry.
export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  company: z.string().trim().max(150),
  role: z.string().trim().max(100),
  email: z.email("Please enter a valid email address").max(255),
  phone: z.string().trim().max(40),
  projectLocation: z.string().trim().max(200),
  message: z.string().trim().min(1, "Please tell us about your project").max(5000),
  /** Wall design summary carried over from the configurator; empty for a plain enquiry. */
  configuration: z.string().trim().max(4000).default(""),
});

export type EnquiryFields = z.infer<typeof enquirySchema>;

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_FILE_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp", "dwg", "dxf"] as const;
export const FILE_ACCEPT = ALLOWED_FILE_EXTENSIONS.map((ext) => `.${ext}`).join(",");

/** Returns a message when the file cannot be accepted, otherwise null. */
export function fileError(fileName: string, sizeBytes: number): string | null {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!(ALLOWED_FILE_EXTENSIONS as readonly string[]).includes(extension)) {
    return "Please attach a PDF, JPG, PNG, WebP, DWG or DXF file";
  }
  if (sizeBytes > MAX_FILE_BYTES) return "The file must be 10 MB or smaller";
  return null;
}
