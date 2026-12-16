import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ContactList } from "@/components/ContactList";
import { PageIntro } from "@/components/PageIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { configuratorCopy } from "@/data/configurator";
import { configToSearch, parseDesign } from "@/lib/configurator/config";
import { summaryLines, summaryText } from "@/lib/configurator/summary";
import { submitEnquiry } from "@/lib/enquiry.functions";
import { enquirySchema, FILE_ACCEPT, fileError } from "@/lib/enquiry.schema";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  // `design` carries a wall design over from the configurator.
  validateSearch: (search: Record<string, unknown>): { design?: string } => {
    const design = search["design"];
    return typeof design === "string" && design.length > 0 && design.length <= 1000 ? { design } : {};
  },
  head: () => ({
    meta: pageMeta(
      "Contact GHISARA — Request a quotation",
      "Send GHISARA your drawings, quantities and selected finishes to request a quotation for genuine leather wall panels and Flex coverings.",
    ),
  }),
  component: ContactPage,
});

type Errors = Partial<Record<string, string>>;

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", required: true },
  { name: "company", label: "Company", type: "text", autoComplete: "organization", required: false },
  { name: "role", label: "Role", type: "text", autoComplete: "organization-title", required: false },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", required: false },
  { name: "projectLocation", label: "Project location", type: "text", autoComplete: "off", required: false },
] as const;

function ContactPage() {
  const send = useServerFn(submitEnquiry);
  const { design } = Route.useSearch();
  const router = useRouter();
  const designConfig = design ? parseDesign(design) : null;
  const designLines = designConfig ? summaryLines(designConfig) : [];
  const [errors, setErrors] = useState<Errors>({});
  const mutation = useMutation({ mutationFn: (formData: FormData) => send({ data: formData }) });
  const result = mutation.data;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const formData = new FormData(event.currentTarget);
    const next: Errors = {};
    const parsed = enquirySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        next[key] ??= issue.message;
      }
    }
    const file = formData.get("file");
    if (file instanceof File && file.size > 0) {
      const problem = fileError(file.name, file.size);
      if (problem) next["file"] = problem;
    } else {
      formData.delete("file");
    }
    if (designConfig) {
      const link =
        window.location.origin +
        router.buildLocation({ to: "/configurator", search: configToSearch(designConfig) }).href;
      formData.set("configuration", `${summaryText(designLines)}\nDesign link: ${link}`);
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    mutation.mutate(formData, {
      onSuccess: (response) => {
        if (!response.ok) toast.error("Your enquiry could not be sent. Please try again.");
      },
      onError: () => toast.error("Your enquiry could not be sent. Please try again."),
    });
  };

  return (
    <>
      <PageIntro eyebrow="Contact" title="Have a project in mind?">
        <p>
          Share your drawings, quantities and selected finishes. We&apos;ll confirm the product
          formats, dimensions and finish selections for your quotation.
        </p>
      </PageIntro>

      <section className="container-page grid gap-16 pb-24 md:grid-cols-[1.4fr_1fr] md:pb-32">
        {result?.ok ? (
          <div role="status" className="border-t pt-8">
            <h2 className="text-3xl font-light tracking-tight">Thank you. Your enquiry has been sent.</h2>
            {result.fileSaved ? null : (
              <p className="mt-4 text-muted-foreground">
                Your message was received, but the file could not be attached. Please send it again
                when we reply.
              </p>
            )}
            <Button variant="outline" size="lg" className="mt-8" onClick={() => mutation.reset()}>
              Send another enquiry
            </Button>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            onChange={() => {
              if (Object.keys(errors).length > 0) setErrors({});
            }}
            noValidate
            className="grid gap-6 sm:grid-cols-2"
          >
            {designConfig ? (
              <div className="border bg-stone p-5 sm:col-span-2">
                <h2 className="text-lg font-light tracking-tight">{configuratorCopy.contactTitle}</h2>
                <dl className="mt-3 grid gap-1.5 text-sm">
                  {designLines.map((line) => (
                    <div key={line.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
                      <dt className="text-muted-foreground">{line.label}</dt>
                      <dd>{line.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="accent-serif mt-3 text-sm text-muted-foreground">{configuratorCopy.disclaimer}</p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <Link to="/configurator" search={configToSearch(designConfig)} className="underline underline-offset-4">
                    {configuratorCopy.contactEdit}
                  </Link>
                  <Link to="/contact" search={{}} resetScroll={false} className="underline underline-offset-4">
                    {configuratorCopy.contactRemove}
                  </Link>
                </div>
              </div>
            ) : null}
            {fields.map((field) => (
              <div key={field.name} className="grid content-start gap-2">
                <Label htmlFor={field.name}>
                  {field.label}
                  {field.required ? <span className="text-cognac"> *</span> : null}
                </Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  required={field.required}
                  aria-invalid={errors[field.name] ? true : undefined}
                  className="h-12 bg-transparent"
                />
                {errors[field.name] ? (
                  <p className="text-sm text-destructive">{errors[field.name]}</p>
                ) : null}
              </div>
            ))}
            <div className="grid content-start gap-2 sm:col-span-2">
              <Label htmlFor="message">
                Message<span className="text-cognac"> *</span>
              </Label>
              <Textarea
                id="message"
                name="message"
                rows={6}
                required
                aria-invalid={errors["message"] ? true : undefined}
                className="bg-transparent"
              />
              {errors["message"] ? (
                <p className="text-sm text-destructive">{errors["message"]}</p>
              ) : null}
            </div>
            <div className="grid content-start gap-2 sm:col-span-2">
              <Label htmlFor="file">Drawings or reference file</Label>
              <Input
                id="file"
                name="file"
                type="file"
                accept={FILE_ACCEPT}
                className="h-12 bg-transparent file:mr-4 file:h-full"
              />
              <p className="accent-serif text-sm text-muted-foreground">
                One file: PDF, JPG, PNG, WebP, DWG or DXF, up to 10 MB.
              </p>
              {errors["file"] ? <p className="text-sm text-destructive">{errors["file"]}</p> : null}
            </div>
            {/* Hidden field that people leave empty. */}
            <div className="hidden" aria-hidden>
              <label htmlFor="website">Website</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="lg" disabled={mutation.isPending}>
                {mutation.isPending ? "Sending…" : "Send enquiry"}
              </Button>
            </div>
          </form>
        )}

        <aside className="md:border-l md:pl-12">
          <h2 className="text-xl font-light tracking-tight">Contact details</h2>
          <div className="mt-6">
            <ContactList />
          </div>
        </aside>
      </section>
    </>
  );
}
