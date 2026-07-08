import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyAccessToken(token);
    if (!payload || payload.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized. Seller access only" }, { status: 401 });
    }

    const store = await prisma.store.findUnique({
      where: { userId: payload.userId },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    // Get aggregate statistics
    const totalProducts = await prisma.product.count({
      where: { storeId: store.id },
    });

    const orders = await prisma.order.findMany({
      where: { storeId: store.id, status: "DELIVERED" },
      select: { total: true },
    });

    const totalEarnings = orders.reduce((sum, order) => sum + order.total, 0);

    const totalOrdersCount = await prisma.order.count({
      where: { storeId: store.id },
    });

    const ratings = await prisma.rating.findMany({
      where: { product: { storeId: store.id } },
      include: {
        user: { select: { name: true, image: true } },
        product: { select: { id: true, name: true, category: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        totalEarnings,
        totalOrders: totalOrdersCount,
        ratings,
      },
    });
  } catch (error) {
    console.error("Store stats error:", error);
    return NextResponse.json({ error: "Failed to load store statistics" }, { status: 500 });
  }
}
