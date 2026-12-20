import assert from "node:assert";
import {
  createProjectFromLead,
  getAdminProjectById,
  setProjectPublication,
  updateProjectImages,
  generateProjectTrackingToken,
  revokeProjectTrackingToken,
  getProjectByTrackingToken,
  attachProjectDocument,
  recordProjectTestimonial,
  updateProjectCompletionChecklist,
} from "../lib/db/admin-projects";

function runPortfolioPublishingTests() {
  console.log("Running Portfolio Publishing & Security Hard Rule Tests...");

  // 1. Create project from approved lead
  const newProject = createProjectFromLead({
    leadId: "lead-test-001",
    customerName: "Sundaramurthy",
    customerPhone: "+91 94444 12345",
    city: "Salem",
    propertyType: "house",
    serviceId: "modular-kitchen",
    title: "Salem Contemporary Kitchen & Pantry",
    teamLead: "Murugan (Lead Carpenter)",
    actorName: "Test Manager",
  });

  assert(newProject.id.startsWith("proj-"), "Project ID must be generated");
  assert.strictEqual(newProject.isPublished, false, "New project must start as unpublished draft");
  assert.strictEqual(
    newProject.hasClientPermission,
    false,
    "Client permission must default to false"
  );
  assert.strictEqual(newProject.customerName, "Sundaramurthy");
  console.log(
    "✓ Project created from approved enquiry initialized as private draft with zero permission"
  );

  // 2. Publication Blocked: Without Client Permission
  const publishWithoutPerm = setProjectPublication(newProject.id, {
    isPublished: true,
    hasClientPermission: false,
  });
  assert.strictEqual(publishWithoutPerm.success, false, "Publishing without permission must fail");
  assert(
    publishWithoutPerm.error?.includes("Strict client permission is required"),
    "Error must cite client permission requirement"
  );
  console.log("✓ Hard Rule Enforced: Publishing strictly blocked when client permission is false");

  // 3. Publication Blocked: When Photos are Missing
  const publishWithoutPhotos = setProjectPublication(newProject.id, {
    isPublished: true,
    hasClientPermission: true,
    permissionProofNote: "WhatsApp confirmation on 24 March",
  });
  assert.strictEqual(publishWithoutPhotos.success, false, "Publishing without photos must fail");
  assert(
    publishWithoutPhotos.error?.includes("At least one project photograph is required"),
    "Error must require project photographs"
  );
  console.log("✓ Hard Rule Enforced: Publishing strictly blocked when zero photographs attached");

  // 4. Publication Blocked: When Alt Text is Missing (Accessibility Rule)
  updateProjectImages(newProject.id, [
    {
      id: "img-test-1",
      projectId: newProject.id,
      url: "/images/projects/chennai-kitchen-1.webp",
      altText: "   ", // Empty whitespace
      caption: "Kitchen setup",
      captionTa: "சமையலறை",
      orderIndex: 0,
      isCover: true,
      isBeforeAfter: false,
    },
  ]);

  const publishWithoutAlt = setProjectPublication(newProject.id, {
    isPublished: true,
    hasClientPermission: true,
    permissionProofNote: "Consent verified",
  });
  assert.strictEqual(publishWithoutAlt.success, false, "Publishing without alt text must fail");
  assert(
    publishWithoutAlt.error?.includes("Accessibility Hard Rule"),
    "Error must enforce accessibility alt-text rule"
  );
  console.log(
    "✓ Hard Rule Enforced: Publishing strictly blocked if any public photo lacks alt text"
  );

  // 5. Publication Succeeds: When Both Permission and Alt Text are Valid
  updateProjectImages(newProject.id, [
    {
      id: "img-test-1",
      projectId: newProject.id,
      url: "/images/projects/chennai-kitchen-1.webp",
      altText: "Modern BWP modular kitchen base cabinets in Salem by Kavi Interior Designer",
      caption: "Salem project setup",
      captionTa: "சேலம் திட்டம்",
      orderIndex: 0,
      isCover: true,
      isBeforeAfter: false,
    },
  ]);

  const validPublish = setProjectPublication(newProject.id, {
    isPublished: true,
    hasClientPermission: true,
    permissionProofNote: "WhatsApp confirmation received on 25 March 2024",
  });
  assert.strictEqual(
    validPublish.success,
    true,
    "Publishing with valid permission and alt text must succeed"
  );

  const projectAfterPub = getAdminProjectById(newProject.id);
  assert.strictEqual(projectAfterPub?.isPublished, true);
  assert.strictEqual(projectAfterPub?.hasClientPermission, true);
  console.log("✓ Publishing succeeds cleanly when permission is recorded and alt text is approved");

  // 6. Testimonial Approval Gating
  const unpermittedTestimonial = recordProjectTestimonial(newProject.id, {
    customerName: "Sundaramurthy",
    customerCity: "Salem",
    message: "Flawless woodwork craftsmanship.",
    hasCustomerPermission: false, // Customer did not consent to public quote
    permissionProofNote: "",
    isApprovedForPublic: true, // Staff attempts to force public display
  });
  assert.strictEqual(
    unpermittedTestimonial.success,
    false,
    "Approving testimonial for public without permission must fail"
  );
  assert(
    unpermittedTestimonial.error?.includes("Approval Blocked"),
    "Error must explain approval block"
  );
  console.log(
    "✓ Hard Rule Enforced: Testimonial cannot be approved for public display without customer permission"
  );

  const permittedTestimonial = recordProjectTestimonial(newProject.id, {
    customerName: "Sundaramurthy",
    customerCity: "Salem",
    message: "Flawless woodwork craftsmanship. No hidden costs.",
    hasCustomerPermission: true,
    permissionProofNote: "Confirmed via WhatsApp audio/text note on 26 March",
    isApprovedForPublic: true,
  });
  assert.strictEqual(
    permittedTestimonial.success,
    true,
    "Testimonial with permission can be approved"
  );
  console.log("✓ Testimonial approved successfully with verified customer consent note");

  // 7. Customer Progress Tracking Tokens: Creation, Resolution, Revocation
  const tokenRes = generateProjectTrackingToken(newProject.id, 30);
  assert.strictEqual(tokenRes.success, true);
  assert(tokenRes.token?.token.startsWith("kavi_trk_"), "Token must use secure unguessable format");

  const validTracking = getProjectByTrackingToken(tokenRes.token!.token);
  assert.strictEqual(validTracking?.project.id, newProject.id, "Valid token resolves to project");
  assert.strictEqual(validTracking?.token.isRevoked, false);

  // Revoke token
  const revokeRes = revokeProjectTrackingToken(newProject.id, tokenRes.token!.id, "Owner");
  assert.strictEqual(revokeRes.success, true);

  const revokedTracking = getProjectByTrackingToken(tokenRes.token!.token);
  assert.strictEqual(revokedTracking, null, "Revoked token must never resolve or grant access");
  console.log(
    "✓ Customer tracking token lifecycle verified: generation, unguessable access, immediate revocation"
  );

  // 8. Confidential Document Attachment
  const docRes = attachProjectDocument(newProject.id, {
    title: "Sealed Final Handover Signoff",
    documentType: "handover_signoff",
    fileName: "Handover-Signoff-Sealed.pdf",
    fileSize: 350000,
    mimeType: "application/pdf",
    storageKey: "docs/salem/handover.pdf",
    uploadedBy: "Site Supervisor",
  });
  assert.strictEqual(docRes.success, true);
  assert.strictEqual(
    docRes.document?.isPrivateToStaff,
    true,
    "Document must be strictly private to staff"
  );
  console.log("✓ Internal documents securely tagged as private to authorized staff only");

  // 9. Completion Checklist & Auto-Complete Trigger
  const checklistRes = updateProjectCompletionChecklist(newProject.id, {
    carpentryCompleted: true,
    electricalFittingsTested: true,
    finalCleaningDone: true,
    handoverSignoffDone: true,
    finalPhotosTaken: true,
  });
  assert.strictEqual(checklistRes.success, true);
  const updatedProject = getAdminProjectById(newProject.id);
  assert.strictEqual(
    updatedProject?.status,
    "completed",
    "Project status should auto-advance to completed"
  );
  assert(updatedProject?.completedDate, "Completed date must be recorded");
  console.log("✓ Completion checklist updates and triggers completed project milestone");

  console.log("\nALL PORTFOLIO PUBLISHING & SECURITY TESTS PASSED SUCCESSFULLY! (9/9)\n");
}

runPortfolioPublishingTests();
