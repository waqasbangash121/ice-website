import Link from "@/components/ui/public-link";
import { quotePolicyPaths } from "@/lib/quote/schema";
import type { QuoteFormCopy } from "@/lib/blocks/quote-experience";

export const emptyQuoteContact = {
  firstName: "", lastName: "", email: "", phone: "", business: "",
  terms: false, privacy: false, conditions: false, marketing: false,
};

type QuoteContact = typeof emptyQuoteContact;
const contactFields = [
  { key: "firstName", label: "First Name", autoComplete: "given-name", maxLength: 80 },
  { key: "lastName", label: "Last Name", autoComplete: "family-name", maxLength: 80 },
  { key: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254, help: "emailHelp" },
  { key: "phone", label: "Contact Number", type: "tel", autoComplete: "tel", maxLength: 30, help: "phoneHelp" },
  { key: "business", label: "Business Name", autoComplete: "organization", maxLength: 160 },
] as const;

const requiredPolicies = [
  { key: "terms", label: "Terms and Conditions" },
  { key: "privacy", label: "Privacy Policy" },
  { key: "conditions", label: "End-of-Lease Cleaning Conditions" },
] as const;

export function QuoteContactFields({
  contact, onChange, copy, isEndOfLease, eligiblePolicyPaths,
}: {
  contact: QuoteContact;
  onChange: (next: QuoteContact) => void;
  copy: Pick<QuoteFormCopy, "emailHelp" | "phoneHelp">;
  isEndOfLease: boolean;
  eligiblePolicyPaths: readonly string[];
}) {
  const policies = requiredPolicies.filter(policy => isEndOfLease || policy.key !== "conditions");
  return <>
    <div className="form-grid">
      {contactFields.map(field => (
        <label key={field.key} className={field.key === "business" ? "field full" : "field"} htmlFor={field.key}>
          {field.label}{field.key === "business" && <> <span>(optional)</span></>}
          <input id={field.key} type={"type" in field ? field.type : "text"} autoComplete={field.autoComplete}
            maxLength={field.maxLength} value={contact[field.key]} onChange={event => onChange({ ...contact, [field.key]: event.target.value })} />
          {"help" in field && copy[field.help] && <small>{copy[field.help]}</small>}
        </label>
      ))}
    </div>
    <fieldset className="extras">
      <legend>Terms and privacy</legend>
      {policies.map(({ key, label }) => {
        const href = quotePolicyPaths[key];
        const available = eligiblePolicyPaths.includes(href);
        return <div key={key}>
          <label className="check-field">
            <input type="checkbox" required disabled={!available} checked={available && contact[key]}
              onChange={event => onChange({ ...contact, [key]: event.target.checked })} />I have read the {label} <span>(required)</span>
          </label>
          {available ? <Link href={href}>Read the {label}</Link> : <small className="field-hint">This policy is awaiting publication.</small>}
        </div>;
      })}
    </fieldset>
    <label className="check-field">
      <input type="checkbox" checked={contact.marketing} onChange={event => onChange({ ...contact, marketing: event.target.checked })} />
      I would like to receive cleaning tips and offers <span>(optional)</span>
    </label>
    <p className="field-hint">Your contact details and choices stay on this page. Leaving marketing unchecked does not affect your quote.</p>
  </>;
}
