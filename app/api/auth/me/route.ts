import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch user details from DB
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        role: true,
        dob: true,
        image: true,
        createdAt: true,
        Address: {
          select: {
            id: true,
            name: true,
            email: true,
            street: true,
            city: true,
            state: true,
            zip: true,
            country: true,
            phone: true,
          },
        },
        store: {
          select: {
            id: true,
            name: true,
            description: true,
            username: true,
            address: true,
            registerPincode: true,
            inventoryPincodes: true,
            status: true,
            isActive: true,
            logo: true,
            email: true,
            contact: true,
          },
        },
        wishlist: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
