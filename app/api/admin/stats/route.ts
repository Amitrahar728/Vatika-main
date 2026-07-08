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
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized. Admin access only" }, { status: 401 });
    }

    // Aggregates
    const products = await prisma.product.count();
    const stores = await prisma.store.count();
    const ordersCount = await prisma.order.count();
    
    // Revenue sum
    const orders = await prisma.order.findMany({
      where: { isPaid: true },
      select: { total: true, createdAt: true },
    });
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);

    // Map monthly/yearly chart data
    const monthlyRevenue: Record<string, number> = {};
    orders.forEach((o) => {
      const month = new Date(o.createdAt).toLocaleString("default", { month: "short", year: "2-digit" });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + o.total;
    });

    const allOrders = Object.entries(monthlyRevenue).map(([date, revenue]) => ({
      date,
      revenue,
    }));

    return NextResponse.json({
      success: true,
      stats: {
        products,
        revenue,
        orders: ordersCount,
        stores,
        allOrders: allOrders.length > 0 ? allOrders : [{ date: "Current", revenue }],
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to load admin analytics" }, { status: 500 });
  }
}
