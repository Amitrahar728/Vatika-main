import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";
import { z } from "zod";
import { OrderStatus } from "@prisma/client";

const checkoutSchema = z.object({
  addressId: z.string().min(1, "Address is required"),
  paymentMethod: z.enum(["COD", "STRIPE"]).default("COD"),
  cartItems: z.record(z.string(), z.number().min(1)), // productId -> quantity
  couponCode: z.string().optional(),
});

export async function GET(req: Request) {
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

    // Role-based logic
    if (payload.role === "ADMIN") {
      const orders = await prisma.order.findMany({
        include: {
          user: { select: { id: true, name: true, email: true } },
          store: { select: { id: true, name: true, logo: true } },
          address: true,
          orderItems: { include: { product: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, orders });
    }

    if (payload.role === "OWNER") {
      const store = await prisma.store.findUnique({
        where: { userId: payload.userId },
      });

      if (!store) {
        return NextResponse.json({ success: true, orders: [] });
      }

      const orders = await prisma.order.findMany({
        where: { storeId: store.id },
        include: {
          user: { select: { id: true, name: true, email: true } },
          address: true,
          orderItems: { include: { product: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, orders });
    }

    // CLIENT: return their own orders
    const orders = await prisma.order.findMany({
      where: { userId: payload.userId },
      include: {
        store: { select: { id: true, name: true, username: true, logo: true } },
        address: true,
        orderItems: { include: { product: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Fetch orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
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
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = checkoutSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { addressId, paymentMethod, cartItems, couponCode } = result.data;

    // Fetch address to verify and get Pincode for shipping estimate
    const address = await prisma.address.findUnique({
      where: { id: addressId, userId: payload.userId },
    });

    if (!address) {
      return NextResponse.json({ error: "Address not found" }, { status: 400 });
    }

    const clientPincode = address.zip; // zip maps to pincode

    // Fetch products
    const productIds = Object.keys(cartItems);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { store: true },
    });

    if (products.length === 0) {
      return NextResponse.json({ error: "No products in cart or products not found" }, { status: 400 });
    }

    // Group items by storeId (nursery)
    const storeGroups: Record<string, { product: typeof products[0]; quantity: number }[]> = {};
    for (const prod of products) {
      if (!storeGroups[prod.storeId]) {
        storeGroups[prod.storeId] = [];
      }
      storeGroups[prod.storeId].push({
        product: prod,
        quantity: cartItems[prod.id],
      });
    }

    // Handle optional coupon
    let couponDiscountPercent = 0;
    let couponData: any = {};
    if (couponCode) {
      const coupon = await prisma.coupon.findFirst({
        where: {
          code: couponCode,
          expiresAt: { gte: new Date() },
        },
      });
      if (coupon) {
        couponDiscountPercent = coupon.discount;
        couponData = { code: coupon.code, discount: coupon.discount };
      }
    }

    const createdOrders = [];

    // Create an order for each store
    for (const [storeId, group] of Object.entries(storeGroups)) {
      const store = group[0].product.store;
      
      // Calculate subtotal
      let subtotal = 0;
      for (const item of group) {
        subtotal += item.product.price * item.quantity;
      }

      // Calculate shipping charges
      // Free if client zip is in store inventory pincodes or matches registerPincode
      const serviceable = store.inventoryPincodes.includes(clientPincode) || store.registerPincode === clientPincode;
      const shippingFee = serviceable ? 0 : 99; // Flat ₹99 if out of main zone, or ₹0 if serviceable

      // Apply coupon discount to subtotal
      const discountAmount = (subtotal * couponDiscountPercent) / 100;
      const total = Math.max(0, subtotal - discountAmount + shippingFee);

      // Create Order in DB
      const order = await prisma.order.create({
        data: {
          userId: payload.userId,
          storeId,
          addressId,
          total,
          isPaid: paymentMethod === "STRIPE", // mock stripe as paid
          paymentMethod,
          shippingFee,
          isCouponUsed: !!couponCode && couponDiscountPercent > 0,
          coupon: couponData,
          status: OrderStatus.PENDING,
          orderItems: {
            create: group.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: {
          orderItems: { include: { product: true } },
          store: true,
          address: true,
          user: true,
        },
      });

      createdOrders.push(order);
    }

    // Clear cart in user profile
    await prisma.user.update({
      where: { id: payload.userId },
      data: { cart: {} },
    });

    return NextResponse.json({
      success: true,
      message: "Order placed successfully",
      orders: createdOrders,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to place order" },
      { status: 500 }
    );
  }
}
