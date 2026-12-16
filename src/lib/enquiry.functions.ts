import { notifyOwner } from "@lovable.dev/email-js";
import { createServerFn } from "@tanstack/react-start";

import { enquirySchema, fileError } from "./enquiry.schema";

const BUCKET = "enquiry-files";

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Invalid form submission");
    const text = (key: string) => {
      const value = input.get(key);
      return typeof value === "string" ? value : "";
    };
    const fields = enquirySchema.parse({
      name: text("name"),
      company: text("company"),
      role: text("role"),
      email: text("email"),
      phone: text("phone"),
      projectLocation: text("projectLocation"),
      message: text("message"),
      configuration: text("configuration"),
    });
    const upload = input.get("file");
    const file = upload instanceof File && upload.size > 0 ? upload : null;
    if (file) {
      const problem = fileError(file.name, file.size);
      if (problem) throw new Error(problem);
    }
    // "website" is a hidden field a person leaves empty.
    return { fields, file, trap: text("website") };
  })
  .handler(async ({ data }) => {
    const { fields, file, trap } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let filePath: string | null = null;
    let fileSaved = true;
    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(-120);
      const path = `${id}/${safeName}`;
      const { error: uploadError } = await supabaseAdmin.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type || "application/octet-stream" });
      if (uploadError) {
        console.error("Enquiry file upload failed", uploadError.message);
        fileSaved = false;
      } else {
        filePath = path;
      }
    }

    const orNull = (value: string) => (value === "" ? null : value);
    const { error } = await supabaseAdmin.from("enquiries").insert({
      id,
      name: fields.name,
      company: orNull(fields.company),
      role: orNull(fields.role),
      email: fields.email,
      phone: orNull(fields.phone),
      project_location: orNull(fields.projectLocation),
      message: fields.message,
      configuration: orNull(fields.configuration),
      file_path: filePath,
      file_name: filePath && file ? file.name.slice(0, 200) : null,
    });
    if (error) {
      console.error("Enquiry insert failed", error.message);
      return { ok: false, fileSaved: false };
    }
    if (trap) return { ok: true, fileSaved }; // a bot: stored, not emailed

    const lines = [
      `Name: ${fields.name}`,
      `Company: ${fields.company || "-"}`,
      `Role: ${fields.role || "-"}`,
      `Email: ${fields.email}`,
      `Phone: ${fields.phone || "-"}`,
      `Project location: ${fields.projectLocation || "-"}`,
      `File: ${filePath && file ? `${file.name} (saved with the enquiry)` : "none"}`,
      "",
      fields.message,
      ...(fields.configuration ? ["", "Wall design from the configurator:", fields.configuration] : []),
    ];
    const result = await notifyOwner(
      { subject: "New GHISARA website enquiry", text: lines.join("\n"), replyTo: fields.email },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `enquiry-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true, fileSaved };
  });
