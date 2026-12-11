"use client";

import { useId, useRef, useState } from "react";
import { site } from "@/config/site";
import { reportPhotoError, reportProblemReasons, reportSuggestedReasons } from "@/lib/report-problem";
import rectificationTiming from "../../../source-data/handoff/2026-12-11/rectification-timing.json";

const supportEmail = "support@instantcleaningexperts.com.au";
const contactFields = [
  { id: "name", label: "Name", type: "text" },
  { id: "email", label: "Email", type: "email" },
  { id: "phone", label: "Phone", type: "tel" },
  { id: "subject", label: "Subject", type: "text" },
] as const;
const reportFields = [...contactFields, { id: "reason", label: "Reason" }, { id: "details", label: "Details" }];
type SelectedPhoto = { id: number; file: File };

export function ReportProblemForm({ showSuggestedReasons = false }: { showSuggestedReasons?: boolean }) {
  const prefix = useId();
  const fields = useRef<HTMLFieldSetElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const nextPhotoId = useRef(0);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string>();
  const [review, setReview] = useState<string[] | null>(null);
  const [needsRetry, setNeedsRetry] = useState(false);
  const [message, setMessage] = useState("");
  const headingId = prefix + "-heading";
  const deliveryId = prefix + "-delivery";
  const detailsHelpId = prefix + "-details-help";
  const photoHelpId = prefix + "-photo-help";
  const photoErrorId = prefix + "-photo-error";

  function previewFields() {
    return fields.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea");
  }

  function checkDetails() {
    for (const field of previewFields() ?? []) {
      if (field.required) field.setCustomValidity(field.value.trim() ? "" : "Please complete this field.");
      if (!field.reportValidity()) {
        setMessage("Check the highlighted field.");
        setNeedsRetry(true);
        return;
      }
    }
    const values = reportFields.map(({ id }) =>
      fields.current?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[data-report-field="${id}"]`)?.value ?? "");
    setReview(values);
    setNeedsRetry(false);
    setMessage("Local checks passed. Your report has not been sent.");
    window.requestAnimationFrame(() => reviewHeading.current?.focus());
  }

  function editDetails() {
    setReview(null);
    setMessage("");
    window.requestAnimationFrame(() => previewFields()?.[0]?.focus());
  }

  function clearDetails() {
    for (const field of previewFields() ?? []) {
      field.value = "";
      field.setCustomValidity("");
    }
    setPhotos([]);
    setPhotoError(undefined);
    setReview(null);
    setNeedsRetry(false);
    setMessage("Preview details and photos cleared.");
  }

  function selectPhotos(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    const error = reportPhotoError(files);
    input.value = "";
    input.setCustomValidity(error ?? "");
    setPhotoError(error);
    setMessage("");
    if (error) return;
    const selection = files.map(file => ({ id: nextPhotoId.current++, file }));
    setPhotos(previous => [...previous, ...selection]);
  }

  // Keep preview controls outside a form so there is no native submission before hydration.
  return (
    <div className="quote-form" role="group" aria-labelledby={headingId}>
      <h2 id={headingId}>Report a Problem Form</h2>
      <p id={deliveryId} className="notice">Form delivery is disabled. Details and photos stay in this open form until you clear it or leave the page.</p>
      <p>Report end-of-lease rectification issues within {rectificationTiming.report.withinHours} hours of {rectificationTiming.report.startsAt}. Email <a className="[overflow-wrap:anywhere]" href={`mailto:${supportEmail}`}>{supportEmail}</a> with the formal inspection report and photos.</p>
      <fieldset ref={fields} hidden={review !== null} aria-describedby={deliveryId} onInput={() => setMessage("")}>
        <legend className="sr-only">Problem report details</legend>
        <div className="form-grid">
          {contactFields.map(({ id, label, type }) => (
            <label className="field" key={id} htmlFor={prefix + "-" + id}>
              {label} <span>(required)</span>
              <input id={prefix + "-" + id} data-report-field={id} type={type} autoComplete="off" required />
            </label>
          ))}
          <label className="field full" htmlFor={prefix + "-reason"}>
            Reason <span>(required)</span>
            <select id={prefix + "-reason"} data-report-field="reason" autoComplete="off" defaultValue="" required>
              <option value="" disabled>Choose the closest reason</option>
              {reportProblemReasons.map(reason => <option key={reason} value={reason}>{reason}</option>)}
              {showSuggestedReasons && <optgroup label="AI-generated suggestions for private review">
                {reportSuggestedReasons.map(reason => <option key={reason} value={reason}>{reason}</option>)}
              </optgroup>}
            </select>
          </label>
          <div className="field full">
            <label htmlFor={prefix + "-details"}>Details <span>(required)</span></label>
            <textarea id={prefix + "-details"} data-report-field="details" autoComplete="off" rows={5} aria-describedby={detailsHelpId} required />
            <small id={detailsHelpId}>Describe what happened and include the visit date and address.</small>
          </div>
          <div className="field full">
            <label htmlFor={prefix + "-photos"}>Photos <span>(optional)</span></label>
            <input
              id={prefix + "-photos"}
              ref={photoInput}
              type="file"
              accept="image/*"
              multiple
              aria-describedby={photoError ? `${photoHelpId} ${photoErrorId}` : photoHelpId}
              aria-invalid={photoError ? true : undefined}
              onChange={event => selectPhotos(event.currentTarget)}
            />
            <small id={photoHelpId}>Choose image files up to 20 MB each.</small>
            {photoError && <div>
              <small className="field-error" id={photoErrorId} role="alert">{photoError} Previously selected photos are kept.</small>
              <button type="button" className="text-button" onClick={() => {
                photoInput.current?.setCustomValidity("");
                setPhotoError(undefined);
              }}>Continue without this selection</button>
            </div>}
            {photos.length > 0 && <ul aria-label="Selected photos">
              {photos.map(({ id, file }) => <li key={id}>
                <span className="[overflow-wrap:anywhere]">{file.name}</span>{" "}
                <button type="button" className="text-button" aria-label={`Remove ${file.name}`}
                  onClick={() => setPhotos(previous => previous.filter(photo => photo.id !== id))}>Remove</button>
              </li>)}
            </ul>}
          </div>
        </div>
      </fieldset>
      {review && <section aria-labelledby={prefix + "-review"}>
        <h3 id={prefix + "-review"} ref={reviewHeading} tabIndex={-1}>Review your unsent report</h3>
        <dl>
          {reportFields.map(({ id, label }, index) =>
            <div key={id}><dt>{label}</dt><dd className="quote-free-text">{review[index]}</dd></div>)}
          <div><dt>Photos</dt><dd>
            {photos.length ? <ul>{photos.map(({ id, file }) => <li key={id} className="[overflow-wrap:anywhere]">{file.name}</li>)}</ul> : "No photos selected"}
          </dd></div>
        </dl>
      </section>}
      <div className="actions">
        {review ? <button type="button" className="button button-secondary" onClick={editDetails}>Edit report details</button> :
          <button type="button" className="button button-secondary" onClick={checkDetails}>{needsRetry ? "Retry local checks" : "Check preview details"}</button>}
        <button type="button" className="button button-secondary" onClick={clearDetails}>Clear preview</button>
        <button type="button" className="button button-primary" aria-describedby={deliveryId} disabled>Send report</button>
      </div>
      <p className="save-status" role="status">{message}</p>
      <p>For an urgent health or safety matter, call <a href={site.phoneHref}>{site.phone}</a>.</p>
    </div>
  );
}
