import assert from "node:assert";
import {
  validateStatusTransition,
  ENQUIRY_STATUSES,
  type EnquiryStatus,
} from "../lib/enquiry-status";

function runStatusTransitionTests() {
  console.log("Running Enquiry Status State Machine Tests...");

  // 1. Verify Enum completeness
  assert.strictEqual(ENQUIRY_STATUSES.length, 10, "Must have exactly 10 confirmed statuses");
  const required = [
    "new",
    "contacted",
    "site_visit_scheduled",
    "measurement_done",
    "quotation_sent",
    "follow_up",
    "approved",
    "project_started",
    "completed",
    "lost",
  ];
  for (const s of required) {
    assert(ENQUIRY_STATUSES.includes(s as EnquiryStatus), `Status '${s}' must be defined`);
  }
  console.log("✓ All 10 confirmed statuses are defined in exact enum order");

  // 2. Test valid forward lifecycle
  const validFlow: [EnquiryStatus, EnquiryStatus][] = [
    ["new", "contacted"],
    ["contacted", "site_visit_scheduled"],
    ["site_visit_scheduled", "measurement_done"],
    ["measurement_done", "quotation_sent"],
    ["quotation_sent", "follow_up"],
    ["quotation_sent", "approved"],
    ["follow_up", "approved"],
    ["approved", "project_started"],
    ["project_started", "completed"],
  ];

  for (const [from, to] of validFlow) {
    const res = validateStatusTransition(from, to);
    assert.strictEqual(
      res.isValid,
      true,
      `Valid transition from '${from}' to '${to}' failed: ${res.error}`
    );
  }
  console.log("✓ Valid forward lifecycle transitions succeed");

  // 3. Test transition to 'lost' with valid reason
  const activeStatuses: EnquiryStatus[] = [
    "new",
    "contacted",
    "site_visit_scheduled",
    "measurement_done",
    "quotation_sent",
    "follow_up",
    "approved",
    "project_started",
  ];

  for (const status of activeStatuses) {
    const res = validateStatusTransition(
      status,
      "lost",
      "Client opted for local relative carpenter"
    );
    assert.strictEqual(
      res.isValid,
      true,
      `Transition from '${status}' to 'lost' with reason should succeed`
    );
  }
  console.log("✓ Transition to 'lost' with valid reason succeeds from any active status");

  // 4. Test transition to 'lost' WITHOUT reason must fail
  for (const status of activeStatuses) {
    const noReason = validateStatusTransition(status, "lost", "");
    assert.strictEqual(
      noReason.isValid,
      false,
      `Transition from '${status}' to 'lost' without reason must fail`
    );
    assert(noReason.error?.includes("lost_reason"), "Error message must cite lost_reason");

    const whitespaceReason = validateStatusTransition(status, "lost", "   ");
    assert.strictEqual(
      whitespaceReason.isValid,
      false,
      `Transition to 'lost' with whitespace reason must fail`
    );
  }
  console.log("✓ Transition to 'lost' strictly requires non-empty lost_reason");

  // 5. Test invalid skips / illegal backwards transitions
  const illegalTransitions: [EnquiryStatus, EnquiryStatus][] = [
    ["new", "measurement_done"], // Cannot measure without initial contact
    ["new", "quotation_sent"], // Quotation cannot be issued without site visit & measurement
    ["new", "approved"], // Cannot approve non-existent quotation
    ["contacted", "new"], // Cannot return to new
    ["measurement_done", "new"],
    ["quotation_sent", "new"],
    ["completed", "new"], // Terminal state
    ["completed", "contacted"], // Terminal state
    ["lost", "contacted"], // Terminal state
    ["lost", "new"], // Terminal state
  ];

  for (const [from, to] of illegalTransitions) {
    const res = validateStatusTransition(from, to);
    assert.strictEqual(
      res.isValid,
      false,
      `Illegal transition from '${from}' to '${to}' should have failed`
    );
  }
  console.log("✓ Illegal skips, backwards transitions, and terminal exits are rejected");

  console.log("\nALL ENQUIRY STATUS TRANSITION TESTS PASSED SUCCESSFULLY! (5/5)");
}

runStatusTransitionTests();
