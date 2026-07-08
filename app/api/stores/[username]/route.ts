import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    const store = await prisma.store.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        logo: true,
        description: true,
        address: true,
        email: true,
        contact: true,
        registerPincode: true,
      },
    });

    if (!store) {
      return NextResponse.json({ error: "Nursery not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      store,
    });
  } catch (error) {
    console.error("Get store error:", error);
    return NextResponse.json({ error: "Failed to get store details" }, { status: 500 });
  }
}
