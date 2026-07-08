import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { z } from "zod";

const wishlistSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});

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

    const wishlist = await prisma.wishlist.findMany({
      where: { userId: payload.userId },
      include: {
        product: {
          include: {
            store: {
              select: {
                id: true,
                name: true,
                username: true,
                logo: true,
              },
            },
            rating: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      wishlist: wishlist.map((w) => w.product),
    });
  } catch (error) {
    console.error("Fetch wishlist error:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 });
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
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = wishlistSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { productId } = result.data;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Toggle logic: if already exists, delete it, else add it.
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: payload.userId,
          productId,
        },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({
        where: {
          userId_productId: {
            userId: payload.userId,
            productId,
          },
        },
      });

      return NextResponse.json({
        success: true,
        added: false,
        message: "Product removed from wishlist",
      });
    }

    const bookmarked = await prisma.wishlist.create({
      data: {
        userId: payload.userId,
        productId,
      },
    });

    return NextResponse.json({
      success: true,
      added: true,
      message: "Product added to wishlist",
      wishlist: bookmarked,
    });
  } catch (error) {
    console.error("Toggle wishlist error:", error);
    return NextResponse.json({ error: "Failed to toggle wishlist item" }, { status: 500 });
  }
}
