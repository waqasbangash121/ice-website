import{requireStaff}from'@/lib/admin/auth';
import{readPolicyReview}from'@/lib/blocks/policy-review';
import{PolicyReview}from'@/components/admin/policy-review';
export default async function Page(){await requireStaff();let documents:Awaited<ReturnType<typeof readPolicyReview>>=[];try{documents=await readPolicyReview();}catch{}return <><header className="admin-heading"><p className="eyebrow">Source review</p><h1>Policy workspace</h1><p>Read the supplied privacy and service terms, explore their sections and see what remains before publication.</p></header><PolicyReview documents={documents}/></>;}
