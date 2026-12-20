import { NextResponse } from "next/server";
import { deleteCustomerPhoto } from "@/lib/photo-ideas/storage";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const url = new URL(req.url);
    const token = url.searchParams.get("token") || req.headers.get("x-photo-token") || "";

    const result = deleteCustomerPhoto(id, token);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      deletionRecord: result.record,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete photo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
