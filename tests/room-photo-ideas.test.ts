import assert from "node:assert/strict";
import {
  validateRoomPhotoBuffer,
  stripJpegMetadata,
  detectImageFormat,
} from "../lib/photo-ideas/validation";
import {
  saveRoomPhotoUpload,
  deleteCustomerPhoto,
  purgeExpiredPhotoUploads,
  attachUploadToEnquiry,
  getRoomPhotoById,
  getPhotoDeletionLog,
} from "../lib/photo-ideas/storage";
import { buildDeterministicRoomAnalysis } from "../lib/photo-ideas/analyze";
import { PRELIMINARY_DESIGN_LABEL, RoomAnalysisResultSchema } from "../lib/photo-ideas/schema";
import { isConceptPilotEnabled } from "../lib/photo-ideas/pilot";
import { createPublicLead, getAdminLeadById } from "../lib/db/leads";

console.log("Running Room Photo Upload & Design Ideas Security Tests...\n");

function makePngBuffer(width: number, height: number, sizePadding = 5000): Buffer {
  const buf = Buffer.alloc(32 + sizePadding);
  // PNG signature
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  buf.writeUInt32BE(13, 8);
  buf.write("IHDR", 12, "ascii");
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

function makeJpegWithExifBuffer(width: number, height: number, sizePadding = 5000): Buffer {
  const soi = Buffer.from([0xff, 0xd8]);
  // APP1 EXIF GPS segment (len = 16 -> 0x0010 including 2 length bytes)
  const app1Payload = Buffer.from("Exif\0\0GPS_SECRET", "ascii");
  const app1Header = Buffer.alloc(4);
  app1Header[0] = 0xff;
  app1Header[1] = 0xe1;
  app1Header.writeUInt16BE(app1Payload.length + 2, 2);

  // SOF0 segment (marker FF C0, length 11, precision 8, height, width, components 3)
  const sof0 = Buffer.alloc(13);
  sof0[0] = 0xff;
  sof0[1] = 0xc0;
  sof0.writeUInt16BE(11, 2);
  sof0[4] = 8;
  sof0.writeUInt16BE(height, 5);
  sof0.writeUInt16BE(width, 7);
  sof0[9] = 3;

  // SOS + scan data + EOI
  const sos = Buffer.from([0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00]);
  const scanPad = Buffer.alloc(sizePadding, 0xaa);
  const eoi = Buffer.from([0xff, 0xd9]);

  return Buffer.concat([soi, app1Header, app1Payload, sof0, sos, scanPad, eoi]);
}

// ==========================================
// Suite 1: Binary Image Validation & EXIF Stripping
// ==========================================
console.log("=== Suite 1: Binary Validation & Malware / EXIF Security ===");
{
  // 1. Reject SVG XSS payload
  const svgPayload = Buffer.from('<svg onload="alert(1)"><script>evil()</script></svg>');
  const svgRes = validateRoomPhotoBuffer(svgPayload);
  assert.equal(svgRes.valid, false);
  console.log("✓ Test 1: Rejected SVG/script payload strictly");

  // 2. Reject tiny resolution image (< 200x200)
  const tinyPng = makePngBuffer(50, 50);
  const tinyRes = validateRoomPhotoBuffer(tinyPng);
  assert.equal(tinyRes.valid, false);
  console.log("✓ Test 2: Rejected sub-200px image resolution");

  // 3. Accept valid PNG with real IHDR dimensions
  const validPng = makePngBuffer(800, 600);
  const pngRes = validateRoomPhotoBuffer(validPng);
  assert.equal(pngRes.valid, true);
  assert.equal(pngRes.format, "png");
  assert.equal(pngRes.width, 800);
  assert.equal(pngRes.height, 600);
  console.log("✓ Test 3: Valid PNG dimensions parsed and accepted cleanly");

  // 4. JPEG server-side EXIF APP1 stripping
  const rawJpg = makeJpegWithExifBuffer(1200, 900);
  assert.ok(rawJpg.includes(Buffer.from("GPS_SECRET")));
  const stripped = stripJpegMetadata(rawJpg);
  assert.equal(stripped.stripped, true);
  assert.equal(stripped.cleaned.includes(Buffer.from("GPS_SECRET")), false);
  assert.equal(detectImageFormat(stripped.cleaned), "jpeg");

  const jpgRes = validateRoomPhotoBuffer(rawJpg);
  assert.equal(jpgRes.valid, true);
  assert.equal(jpgRes.width, 1200);
  assert.equal(jpgRes.height, 900);
  assert.equal(jpgRes.sanitizedBuffer?.includes(Buffer.from("GPS_SECRET")), false);
  console.log(
    "✓ Test 4: Server JPEG APP1 EXIF/GPS segment stripped while preserving pixels & SOF dimensions"
  );
}

// ==========================================
// Suite 2: Customer Deletion & Retention Auto-Purge
// ==========================================
console.log("\n=== Suite 2: Storage, Deletion & Retention Job ===");
{
  const validPng = makePngBuffer(1024, 768);

  // 5. Customer delete removes photo and writes deletion audit log
  const saved1 = saveRoomPhotoUpload({
    buffer: validPng,
    mimeType: "image/png",
    format: "png",
    sizeBytes: validPng.length,
    width: 1024,
    height: 768,
    exifStripped: true,
  });
  assert.ok(getRoomPhotoById(saved1.id));

  const delRes = deleteCustomerPhoto(saved1.id, saved1.ownerToken);
  assert.equal(delRes.success, true);
  assert.equal(delRes.record?.reason, "customer_requested");
  assert.equal(getRoomPhotoById(saved1.id), null);
  assert.ok(getPhotoDeletionLog().some((r) => r.uploadId === saved1.id));
  console.log("✓ Test 5: Customer delete removes upload from storage and records audit entry");

  // 6. Retention auto-purge removes expired unattached uploads, preserves active enquiry uploads
  const unattachedExpired = saveRoomPhotoUpload({
    buffer: validPng,
    mimeType: "image/png",
    format: "png",
    sizeBytes: validPng.length,
    exifStripped: true,
    retentionHours: 1,
  });
  const attachedExpired = saveRoomPhotoUpload({
    buffer: validPng,
    mimeType: "image/png",
    format: "png",
    sizeBytes: validPng.length,
    exifStripped: true,
    retentionHours: 1,
  });
  attachUploadToEnquiry(attachedExpired.id, "lead-test-enquiry");

  const futureTime = Date.now() + 2 * 3600 * 1000;
  const purge = purgeExpiredPhotoUploads(futureTime);
  assert.ok(purge.purgedRecords.some((r) => r.uploadId === unattachedExpired.id));
  assert.equal(getRoomPhotoById(unattachedExpired.id), null);
  assert.ok(getRoomPhotoById(attachedExpired.id) !== null);
  console.log(
    "✓ Test 6: Retention job auto-purged expired unattached upload while retaining active enquiry photo"
  );
}

// ==========================================
// Suite 3: Vision Analysis, Non-Room Handling & Handover
// ==========================================
console.log("\n=== Suite 3: Analysis Output Schema, Safety & Enquiry Handover ===");
{
  const validPng = makePngBuffer(1200, 900);

  // 7. Poor / non-room photo polite retake
  const badPhoto = buildDeterministicRoomAnalysis({
    buffer: validPng,
    mimeType: "image/png",
    locale: "ta",
    fileNameHint: "selfie.jpg",
  });
  assert.equal(RoomAnalysisResultSchema.safeParse(badPhoto).success, true);
  assert.equal(badPhoto.isRoomPhoto, false);
  assert.equal(badPhoto.styleDirections.length, 0);
  assert.ok((badPhoto.politeRetakeRequest || "").includes("புகைப்பட"));
  console.log(
    "✓ Test 7: Non-room photo returns polite Tamil retake request with zero fake recommendations"
  );

  // 8. Valid living room analysis returns 3 preliminary style cards
  const goodPhoto = buildDeterministicRoomAnalysis({
    buffer: validPng,
    mimeType: "image/png",
    locale: "en",
    roomHint: "living_room",
  });
  const parsed = RoomAnalysisResultSchema.safeParse(goodPhoto);
  assert.equal(parsed.success, true);
  assert.equal(goodPhoto.isRoomPhoto, true);
  assert.equal(goodPhoto.styleDirections.length, 3);
  for (const s of goodPhoto.styleDirections) {
    assert.equal(s.label, PRELIMINARY_DESIGN_LABEL);
    assert.ok(s.colourPalette.length >= 3);
  }
  console.log(
    "✓ Test 8: Valid room produces Zod-validated observations and 3 preliminary style palettes"
  );

  // 9. Optional concept pilot off by default
  assert.equal(isConceptPilotEnabled(), false);
  console.log("✓ Test 9: Optional AI concept image-editing pilot verified OFF by default");

  // 10. Share with Kavi's team creates source = ai_photo lead
  const lead = createPublicLead({
    customerName: "Anitha S",
    phone: "+919840199999",
    city: "Coimbatore",
    service: "tv-units",
    source: "ai_photo",
    chosenStyle: "Warm South Indian Teak & Ivory",
    aiChatSummary: "Room Type: Living Room\nChosen Style: Warm South Indian Teak & Ivory",
    uploadedImages: [
      {
        id: "photo_test_1",
        url: "/api/photo-ideas/image/photo_test_1",
        label: "Living Room",
        uploadedAt: new Date().toISOString(),
      },
    ],
  });
  const fetched = getAdminLeadById(lead.id);
  assert.equal(fetched?.source, "ai_photo");
  assert.equal(fetched?.chosenStyle, "Warm South Indian Teak & Ivory");
  assert.equal(fetched?.uploadedImages?.length, 1);
  console.log(
    "✓ Test 10: Share with Kavi's team creates ai_photo lead with attached photo & style"
  );
}

console.log("\n🎉 All Room Photo Upload & Design Ideas tests passed successfully!\n");
