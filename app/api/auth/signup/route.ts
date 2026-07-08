import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  mobile: z.string().optional(),
  role: z.enum(["CLIENT", "OWNER", "ADMIN"]).default("CLIENT"),
  dob: z.string().optional().nullable(),
  // Store / Nursery fields if role is OWNER
  nurseryName: z.string().optional(),
  nurseryDescription: z.string().optional(),
  nurseryAddress: z.string().optional(),
  registerPincode: z.string().optional(),
  inventoryPincodes: z.array(z.string()).optional(),
  nurseryEmail: z.string().optional(),
  nurseryContact: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = signupSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      password,
      mobile,
      role,
      dob,
      nurseryName,
      nurseryDescription,
      nurseryAddress,
      registerPincode,
      inventoryPincodes,
      nurseryEmail,
      nurseryContact,
    } = result.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        mobile: mobile || null,
        role,
        dob: dob ? new Date(dob) : null,
      },
    });

    // If role is OWNER, automatically create Store/Nursery Profile
    if (role === "OWNER") {
      const storeName = nurseryName || `${name}'s Nursery`;
      const storeUsername = storeName.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Math.floor(Math.random() * 1000);
      await prisma.store.create({
        data: {
          userId: user.id,
          name: storeName,
          username: storeUsername,
          description: nurseryDescription || "Welcome to our premium plant nursery!",
          address: nurseryAddress || "Not specified",
          registerPincode: registerPincode || "",
          inventoryPincodes: inventoryPincodes || [],
          email: nurseryEmail || email,
          contact: nurseryContact || mobile || "Not specified",
          status: "pending", // platform admin needs to approve
          isActive: false,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
