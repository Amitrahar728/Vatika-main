import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { z } from "zod";

const couponCreateSchema = z.object({
  code: z.string().min(2, "Code must be at least 2 characters").toUpperCase(),
  description: z.string().min(3, "Description is required"),
  discount: z.number().min(1).max(100, "Discount must be between 1% and 100%"),
  forNewUser: z.boolean().default(false),
  forMember: z.boolean().default(false),
  isPublic: z.boolean().default(true),
  expiresAt: z.string(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code") || undefined;

    // Apply / check a single coupon code
    if (code) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: code.toUpperCase() },
      });

      if (!coupon) {
        return NextResponse.json({ error: "Coupon code not found" }, { status: 404 });
      }

      if (new Date() > new Date(coupon.expiresAt)) {
        return NextResponse.json({ error: "Coupon code has expired" }, { status: 400 });
      }

      return NextResponse.json({ success: true, coupon });
    }

    // List all coupons
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, coupons });
  } catch (error) {
    console.error("Fetch coupons error:", error);
    return NextResponse.json({ error: "Failed to fetch coupons" }, { status: 500 });
  }
}

export async function POST(req: Request) {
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

    const body = await req.json();
    const result = couponCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { code, description, discount, forNewUser, forMember, isPublic, expiresAt } = result.data;

    const existing = await prisma.coupon.findUnique({
      where: { code },
    });

    if (existing) {
      return NextResponse.json({ error: "Coupon code already exists" }, { status: 400 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description,
        discount,
        forNewUser,
        forMember,
        isPublic,
        expiresAt: new Date(expiresAt),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    console.error("Create coupon error:", error);
    return NextResponse.json({ error: "Failed to create coupon" }, { status: 500 });
  }
}
