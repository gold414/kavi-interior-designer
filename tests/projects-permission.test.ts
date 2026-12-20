import assert from "node:assert";
import {
  getPublicProjects,
  getPublicProjectBySlug,
  getRelatedProjects,
  getAllPublicProjectSlugs,
} from "@/lib/db/projects";
import { SEED_PROJECTS } from "@/lib/seed-projects";

function runTests() {
  console.log("Running Project Permission & Security Tests...");

  // Test 1: Seed data contains unpermitted/unpublished test fixtures
  const unpermittedFixture = SEED_PROJECTS.find(
    (p) => p.slug === "unapproved-client-project-confidential"
  );
  assert(unpermittedFixture, "Fixture for unpermitted project must exist");
  assert.strictEqual(
    unpermittedFixture.hasClientPermission,
    false,
    "Fixture must have hasClientPermission = false"
  );

  const draftFixture = SEED_PROJECTS.find((p) => p.slug === "draft-unpublished-villa-project");
  assert(draftFixture, "Fixture for draft project must exist");
  assert.strictEqual(draftFixture.isPublished, false, "Fixture must have isPublished = false");

  // Test 2: getPublicProjects() NEVER returns unapproved or draft projects
  const { projects: publicProjects } = getPublicProjects({ limit: 100 });

  const leakedUnpermitted = publicProjects.find(
    (p) => p.slug === "unapproved-client-project-confidential"
  );
  assert.strictEqual(
    leakedUnpermitted,
    undefined,
    "SECURITY BREACH: Project without client permission was returned in public list"
  );

  const leakedDraft = publicProjects.find((p) => p.slug === "draft-unpublished-villa-project");
  assert.strictEqual(
    leakedDraft,
    undefined,
    "SECURITY BREACH: Unpublished draft project was returned in public list"
  );

  // Test 3: Every returned project strictly satisfies both flags
  for (const project of publicProjects) {
    assert.strictEqual(
      project.isPublished,
      true,
      `Project ${project.slug} must have isPublished=true`
    );
    assert.strictEqual(
      project.hasClientPermission,
      true,
      `Project ${project.slug} must have hasClientPermission=true`
    );
  }
  console.log("✓ getPublicProjects() strictly enforces publication and client permission");

  // Test 4: getPublicProjectBySlug() returns null for unapproved/draft projects
  const directUnpermitted = getPublicProjectBySlug("unapproved-client-project-confidential");
  assert.strictEqual(
    directUnpermitted,
    null,
    "SECURITY BREACH: Direct slug query returned project without client permission"
  );

  const directDraft = getPublicProjectBySlug("draft-unpublished-villa-project");
  assert.strictEqual(
    directDraft,
    null,
    "SECURITY BREACH: Direct slug query returned unpublished draft project"
  );
  console.log("✓ getPublicProjectBySlug() returns null for unapproved or draft projects");

  // Test 5: getRelatedProjects() NEVER suggests unapproved projects
  const related = getRelatedProjects(
    "chennai-modular-kitchen-bwp",
    ["residential", "modular-kitchen"],
    "chennai"
  );
  for (const r of related) {
    assert.strictEqual(
      r.isPublished && r.hasClientPermission,
      true,
      "Related projects must be published and have client permission"
    );
    assert.notStrictEqual(
      r.slug,
      "unapproved-client-project-confidential",
      "Unpermitted project found in related projects"
    );
  }
  console.log("✓ getRelatedProjects() never suggests unapproved projects");

  // Test 6: getAllPublicProjectSlugs() only returns approved slugs
  const allSlugs = getAllPublicProjectSlugs();
  assert(
    !allSlugs.includes("unapproved-client-project-confidential"),
    "Unpermitted slug found in static params"
  );
  assert(
    !allSlugs.includes("draft-unpublished-villa-project"),
    "Draft slug found in static params"
  );
  console.log("✓ getAllPublicProjectSlugs() excludes unapproved slugs");

  // Test 7: Alt text requirement — every image in every public project MUST have non-empty alt text
  for (const project of publicProjects) {
    assert(
      project.coverImage.altText && project.coverImage.altText.trim().length > 5,
      `Cover image on ${project.slug} must have descriptive alt text`
    );
    for (const img of project.images) {
      assert(
        img.altText && img.altText.trim().length > 5,
        `Image ${img.id} in ${project.slug} must have descriptive alt text`
      );
    }
  }
  console.log("✓ Alt text strictly enforced on all public project images");

  console.log("\nALL PERMISSION & SECURITY TESTS PASSED SUCCESSFULLY! (7/7)");
}

runTests();
