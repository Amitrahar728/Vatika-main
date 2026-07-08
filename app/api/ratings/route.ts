import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { z } from "zod";

const ratingSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  rating: z.number().min(1, "Min rating is 1").max(5, "Max rating is 5"),
  review: z.string().min(2, "Review must be at least 2 characters"),
});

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
    const result = ratingSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { productId, rating, review } = result.data;

    // Check if the product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Optional: check if user bought this product to write reviews, or just let them rate.
    // Let's create the rating entry.
    const newRating = await prisma.rating.create({
      data: {
        userId: payload.userId,
        productId,
        rating,
        review,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review submitted successfully",
      rating: newRating,
    });
  } catch (error) {
    console.error("Submit rating error:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
