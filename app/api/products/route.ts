import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { z } from "zod";
import { Category } from "@prisma/client";

const productCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  mrp: z.number().min(0, "MRP must be positive"),
  price: z.number().min(0, "Price must be positive"),
  images: z.array(z.string()).min(1, "At least one image is required"),
  category: z.nativeEnum(Category),
  variants: z.array(z.any()).default([]),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") as Category || undefined;
    const minPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;
    const rating = searchParams.get("rating") ? parseInt(searchParams.get("rating")!) : undefined;
    const sort = searchParams.get("sort") || "latest";
    const storeId = searchParams.get("storeId") || undefined;
    const storeUsername = searchParams.get("storeUsername") || undefined;

    // Build Prisma query
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (storeId) {
      where.storeId = storeId;
    }

    if (storeUsername) {
      where.store = { username: storeUsername };
    }

    // Fetch products
    let products = await prisma.product.findMany({
      where,
      include: {
        store: {
          select: {
            id: true,
            name: true,
            username: true,
            logo: true,
          },
        },
        rating: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    // Client-side or post-query average rating filtering
    if (rating !== undefined) {
      products = products.filter((p) => {
        if (p.rating.length === 0) return rating <= 0;
        const avg = p.rating.reduce((acc, curr) => acc + curr.rating, 0) / p.rating.length;
        return avg >= rating;
      });
    }

    // Sorting
    if (sort === "price-asc") {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === "discount") {
      // sort by percentage discount
      const getDisc = (p: any) => ((p.mrp - p.price) / p.mrp) * 100;
      products.sort((a, b) => getDisc(b) - getDisc(a));
    } else {
      // default latest
      products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return NextResponse.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Fetch products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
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
    if (!payload || (payload.role !== "OWNER" && payload.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized. Seller access only" }, { status: 401 });
    }

    const body = await req.json();
    const result = productCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Get Owner's Store ID
    const userStore = await prisma.store.findUnique({
      where: { userId: payload.userId },
    });

    if (!userStore) {
      return NextResponse.json(
        { error: "Nursery Profile not found. Please create one." },
        { status: 400 }
      );
    }

    if (!userStore.isActive) {
      return NextResponse.json(
        { error: "Nursery is pending approval. You cannot list products yet." },
        { status: 403 }
      );
    }

    const { name, description, mrp, price, images, category, variants } = result.data;

    const product = await prisma.product.create({
      data: {
        name,
        description,
        mrp,
        price,
        images,
        category,
        variants: variants || [],
        storeId: userStore.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
