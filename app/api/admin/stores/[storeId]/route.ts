import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { z } from "zod";

const storeUpdateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PUT(req: Request, { params }: { params: Promise<{ storeId: string }> }) {
  try {
    const { storeId } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized. Admin access only" }, { status: 401 });
    }

    const body = await req.json();
    const result = storeUpdateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (result.data.status !== undefined) {
      updateData.status = result.data.status;
      // Auto-enable active if approved
      if (result.data.status === "approved") {
        updateData.isActive = true;
      } else if (result.data.status === "rejected") {
        updateData.isActive = false;
      }
    }
    if (result.data.isActive !== undefined) {
      updateData.isActive = result.data.isActive;
    }

    const updatedStore = await prisma.store.update({
      where: { id: storeId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Nursery updated successfully",
      store: updatedStore,
    });
  } catch (error) {
    console.error("Update store status error:", error);
    return NextResponse.json({ error: "Failed to update nursery profile" }, { status: 500 });
  }
}
