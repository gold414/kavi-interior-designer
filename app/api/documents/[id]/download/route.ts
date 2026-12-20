import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/permissions";
import { getAdminProjectsList } from "@/lib/db/admin-projects";

export async function GET(_req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;

    // Strict Authorization Check: Only authenticated staff can download project documents!
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized: Staff login required to download confidential project documents." },
        { status: 401 }
      );
    }

    if (!canAccess(session.user.role, "projects", "view")) {
      return NextResponse.json(
        { error: "Forbidden: You do not have permission to view project documents." },
        { status: 403 }
      );
    }

    // Locate document in projects
    const allProjects = getAdminProjectsList();
    let foundDoc = null;
    let foundProject = null;

    for (const p of allProjects) {
      const doc = p.documents.find((d) => d.id === id);
      if (doc) {
        foundDoc = doc;
        foundProject = p;
        break;
      }
    }

    if (!foundDoc || !foundProject) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    // Generate sample document payload with appropriate headers
    const sampleContent = Buffer.from(
      `%PDF-1.4\n% KAVI INTERIOR DESIGNER — CONFIDENTIAL STAFF DOCUMENT\n% Document ID: ${foundDoc.id}\n% Project: ${foundProject.title}\n% Title: ${foundDoc.title}\n% Document Type: ${foundDoc.documentType}\n% Uploaded By: ${foundDoc.uploadedBy} on ${foundDoc.uploadedAt}\n% (RESTRICTED ACCESS — STAFF ONLY)\n%%EOF`
    );

    return new NextResponse(sampleContent, {
      status: 200,
      headers: {
        "Content-Type": foundDoc.mimeType || "application/pdf",
        "Content-Disposition": `attachment; filename="${foundDoc.fileName}"`,
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error downloading document.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
