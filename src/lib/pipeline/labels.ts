import type { BadgeTone } from '@/components/ui/badge';
import type {
  EmailType,
  EmailVerificationStatus,
  PipelineNextStep,
  PipelineStage,
} from '@/lib/supabase/database.types';

/**
 * Presentation for the pipeline enums and ONLY presentation.
 *
 * The rules that decide a stage or a next step live in Postgres
 * (public.compute_pipeline_stage / public.compute_next_step). If you find
 * yourself writing an `if` here that picks a stage, it belongs in the migration
 * instead: two implementations of the same rule is how the board and the
 * scheduled sender start disagreeing about what a lead needs.
 */

export interface StageMeta {
  label: string;
  /** One line explaining what this stage means, for tooltips and empty states. */
  description: string;
  tone: BadgeTone;
}

export const STAGE_META: Record<PipelineStage, StageMeta> = {
  need_email: {
    label: 'Need Email',
    description: 'No contact address on file yet. Someone has to find one.',
    tone: 'danger',
  },
  /*
   * Split out of need_email in 0026/0027.
   *
   * Both stages end in "go and find an address", which is why they shared one
   * for a while ,but the dashboard has always shown them as two tiles, because
   * a lead that was never sourced and a lead whose address bounced are different
   * work. Sharing a stage meant the tiles read 307 and 19 while the stage filter
   * read 326, and nothing on screen explained the arithmetic.
   */
  dead_email: {
    label: 'Dead Address',
    description: 'The address on file was proved undeliverable. It needs replacing.',
    tone: 'danger',
  },
  need_verification: {
    label: 'Need Verification',
    description: 'An address exists but has not been confirmed deliverable.',
    tone: 'warning',
  },
  research: {
    label: 'Researching',
    description: 'Address verified. Research has not been written.',
    tone: 'info',
  },
  draft: {
    label: 'Needs Draft',
    description: 'Research is done. No email has been drafted.',
    tone: 'info',
  },
  review: {
    label: 'Draft Ready',
    description: 'An initial draft exists and is waiting for a human to approve it.',
    tone: 'violet',
  },
  /*
   * "Approved" in this system always means ONE DRAFT was signed off, and this
   * stage is reached only by the INITIAL one ,`lead_pipeline.approved` is set
   * by the email_versions trigger for type='initial' and by nothing else.
   * Approving a follow-up marks that draft and moves no stage.
   */
  approved: {
    label: 'Initial Approved',
    description: 'The first email is signed off and verified. Nothing has been sent yet.',
    tone: 'success',
  },
  initial_sent: {
    label: 'Initial Sent',
    description: 'The first email has gone out.',
    tone: 'primary',
  },
  followup1_sent: {
    label: 'Follow-up 1 Sent',
    description: 'The first follow-up has gone out.',
    tone: 'primary',
  },
  followup2_sent: {
    label: 'Follow-up 2 Sent',
    description: 'The sequence is complete.',
    tone: 'primary',
  },
  replied: {
    label: 'Replied',
    description: 'The prospect responded. Sending has stopped.',
    tone: 'success',
  },
  closed: {
    label: 'Closed',
    description: 'The workflow has been closed out.',
    tone: 'neutral',
  },
};

export interface NextStepMeta {
  label: string;
  /** What the operator should actually do. Shown under the label. */
  hint: string;
  tone: BadgeTone;
  /** True when the system can perform this itself, given the right settings. */
  automatable: boolean;
}

export const NEXT_STEP_META: Record<PipelineNextStep, NextStepMeta> = {
  need_email: {
    label: 'Need Email',
    hint: 'Find a contact address before anything else can happen.',
    tone: 'danger',
    automatable: false,
  },
  need_verification: {
    label: 'Need Verification',
    hint: 'Confirm the address is deliverable, then mark it verified.',
    tone: 'warning',
    automatable: false,
  },
  research_lead: {
    label: 'Research Lead',
    hint: 'Write the research summary for this business.',
    tone: 'info',
    automatable: false,
  },
  generate_draft: {
    label: 'Generate Draft',
    hint: 'Produce the initial email from the research and personalization.',
    tone: 'info',
    automatable: false,
  },
  approve_draft: {
    label: 'Approve Initial Draft',
    hint: 'Read the first email and approve or reject it.',
    tone: 'violet',
    automatable: false,
  },
  send_initial_email: {
    label: 'Send Initial Email',
    hint: 'Initial email approved and verified. Waiting to go out.',
    tone: 'success',
    automatable: true,
  },
  await_followup1: {
    label: 'Awaiting Follow-up 1',
    hint: 'Sent. Follow-up 1 is scheduled and not due yet.',
    tone: 'neutral',
    automatable: true,
  },
  send_followup1: {
    label: 'Send Follow-up 1',
    hint: 'Follow-up 1 is due now.',
    tone: 'primary',
    automatable: true,
  },
  await_followup2: {
    label: 'Awaiting Follow-up 2',
    hint: 'Follow-up 1 sent. Follow-up 2 is scheduled and not due yet.',
    tone: 'neutral',
    automatable: true,
  },
  send_followup2: {
    label: 'Send Follow-up 2',
    hint: 'Follow-up 2 is due now.',
    tone: 'primary',
    automatable: true,
  },
  close_workflow: {
    label: 'Review Reply',
    hint: 'The prospect replied, or the sequence is exhausted. Nothing closes by itself: read it and close the lead yourself if it is over.',
    tone: 'success',
    automatable: false,
  },
  complete: {
    label: 'Complete',
    hint: 'Nothing left to do.',
    tone: 'neutral',
    automatable: false,
  },
};

export const VERIFICATION_META: Record<
  EmailVerificationStatus,
  { label: string; hint: string; tone: BadgeTone }
> = {
  unverified: {
    label: 'Unverified',
    hint: 'Never checked. Export it and run it through a verifier.',
    tone: 'neutral',
  },
  valid: {
    label: 'Verified',
    hint: 'Deliverable. Either a verifier confirmed it or a real email was accepted.',
    tone: 'success',
  },
  accept_all: {
    label: 'Catch-all',
    hint: 'The domain accepts every address, so the check proved nothing either way.',
    tone: 'warning',
  },
  unknown: {
    label: 'Unknown',
    hint: 'The verifier could not decide. Worth re-running.',
    tone: 'warning',
  },
  invalid: {
    label: 'Dead',
    hint: 'Proved undeliverable. This lead needs a new address.',
    tone: 'danger',
  },
};

/**
 * Send priority, from public.compute_send_priority().
 *
 * Ordering only ,nothing here gates a send. An address confirmed from the
 * company's own website is worth mailing; it simply goes out after the ones a
 * verifier proved, so a bad hand-confirmation costs less reputation.
 *
 * Presentation only. The rule lives in SQL; do not re-derive it here.
 */
export const SEND_PRIORITY_META: Record<number, { label: string; hint: string; tone: BadgeTone }> = {
  1: {
    label: 'Priority 1',
    hint: 'A verifier proved this address, or a real email was already delivered to it. Goes out first.',
    tone: 'success',
  },
  2: {
    label: 'Priority 2',
    hint: 'You confirmed this address yourself and no verifier had said anything against it. Goes out after priority 1.',
    tone: 'primary',
  },
  3: {
    label: 'Priority 3',
    hint: 'You confirmed this address after the verifier tried and could not decide. Goes out last.',
    tone: 'warning',
  },
  9: {
    label: 'Not sendable',
    hint: 'Either unverified, or a verifier proved this exact address undeliverable.',
    tone: 'neutral',
  },
};

export const EMAIL_TYPE_LABELS: Record<EmailType, string> = {
  initial: 'Initial Email',
  followup1: 'Follow-up 1',
  followup2: 'Follow-up 2',
};

export const EMAIL_TYPE_SHORT: Record<EmailType, string> = {
  initial: 'Initial',
  followup1: 'F/U 1',
  followup2: 'F/U 2',
};
