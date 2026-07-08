const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding started...");

  // Clean DB
  try {
    await prisma.supportTicket.deleteMany({});
    await prisma.wishlist.deleteMany({});
    await prisma.rating.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.store.deleteMany({});
    await prisma.address.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.coupon.deleteMany({});
  } catch (e) {
    console.log("Error cleaning DB, continuing...", e.message);
  }

  const hashedDefaultPassword = await bcrypt.hash("password123", 10);

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      name: "Admin Vatika",
      email: "admin@vatika.com",
      password: hashedDefaultPassword,
      mobile: "+919999999999",
      role: "ADMIN",
    },
  });

  const owner = await prisma.user.create({
    data: {
      name: "Rajesh Sharma",
      email: "owner@vatika.com",
      password: hashedDefaultPassword,
      mobile: "+919876543210",
      role: "OWNER",
    },
  });

  const client = await prisma.user.create({
    data: {
      name: "Amit Patel",
      email: "client@vatika.com",
      password: hashedDefaultPassword,
      mobile: "+919123456789",
      role: "CLIENT",
      dob: new Date("1995-05-15"),
    },
  });

  console.log("Users created.");

  // 2. Create Store (Nursery Profile) for রাজেশ
  const store = await prisma.store.create({
    data: {
      userId: owner.id,
      name: "Vatika Botanical Nursery",
      username: "vatika-nursery",
      description: "Vatika Botanical Nursery is a leading distributor of premium houseplants, organic hybrid seeds, high-grade garden tools, and seasonal saplings based in Pune.",
      address: "Lane 4, Koregaon Park, Pune, Maharashtra",
      registerPincode: "411001",
      inventoryPincodes: ["411001", "411002", "411003", "411004", "110001", "110002"],
      status: "approved",
      isActive: true,
      logo: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=200",
      email: "vatikanursery@gmail.com",
      contact: "+91 98765 43210",
    },
  });

  console.log("Store created.");

  // 3. Create saved addresses for client
  const clientAddress1 = await prisma.address.create({
    data: {
      userId: client.id,
      name: "Amit Patel (Home)",
      email: "client@vatika.com",
      street: "Flat 402, Sunshine Apts, Kothrud",
      city: "Pune",
      state: "Maharashtra",
      zip: "411003", // Serviceable by Vatika
      country: "India",
      phone: "+91 91234 56789",
    },
  });

  const clientAddress2 = await prisma.address.create({
    data: {
      userId: client.id,
      name: "Amit Patel (Office)",
      email: "client@vatika.com",
      street: "Building B, Tech Zone, Hinjewadi Phase 2",
      city: "Pune",
      state: "Maharashtra",
      zip: "411057", // Not listed in inventoryPincodes
      country: "India",
      phone: "+91 91234 56788",
    },
  });

  console.log("Addresses created.");

  // 4. Create Products
  const productsData = [
    {
      name: "Swiss Cheese Monstera Deliciosa",
      description: "A popular indoor evergreen plant known for its iconic natural leaf perforations. Prefers bright indirect light and moderately moist soil.",
      mrp: 599,
      price: 399,
      images: [
        "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=500",
        "https://images.unsplash.com/photo-1614594805323-e5709577f80d?auto=format&fit=crop&q=80&w=500"
      ],
      category: "PLANTS",
      inStock: true,
      variants: [
        { type: "potSize", value: "Small Ceramic Pot", priceModifier: 0 },
        { type: "potSize", value: "Medium Terracotta Pot", priceModifier: 150 },
        { type: "potSize", value: "Large Premium Pot", priceModifier: 300 }
      ]
    },
    {
      name: "Snake Plant Laurentii (Sansevieria)",
      description: "One of the hardiest indoor plants. Exceptional air-purifying qualities. Thrives in low light conditions and needs minimal watering.",
      mrp: 499,
      price: 299,
      images: [
        "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&q=80&w=500"
      ],
      category: "PLANTS",
      inStock: true,
      variants: [
        { type: "height", value: "1ft", priceModifier: 0 },
        { type: "height", value: "2ft", priceModifier: 200 }
      ]
    },
    {
      name: "Premium Fiddle Leaf Fig (Ficus Lyrata)",
      description: "A gorgeous statement plant for offices and living rooms. Features large, heavily veined violin-shaped leaves on tall slender stems.",
      mrp: 1499,
      price: 999,
      images: [
        "https://images.unsplash.com/photo-1597055181300-e3633a207518?auto=format&fit=crop&q=80&w=500"
      ],
      category: "PLANTS",
      inStock: true,
      variants: [
        { type: "height", value: "2ft", priceModifier: 0 },
        { type: "height", value: "4ft", priceModifier: 800 }
      ]
    },
    {
      name: "Organic Sweet Basil Herb Seeds",
      description: "Easy-to-grow culinary sweet basil seeds. 100% organic and untreated. High germination rate of above 85%. Yields fragrant large leaves.",
      mrp: 149,
      price: 79,
      images: [
        "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=500"
      ],
      category: "SEEDS",
      inStock: true,
      variants: []
    },
    {
      name: "Cherry Tomato Hybrid F1 Seeds",
      description: "High yielding hybrid cherry tomato seeds. Ideal for balcony terrace gardening and pots. Seed packet contains 50 seeds.",
      mrp: 199,
      price: 99,
      images: [
        "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=500"
      ],
      category: "SEEDS",
      inStock: true,
      variants: []
    },
    {
      name: "Premium Cast Iron Pruning Shears",
      description: "Ultra-sharp bypass pruning shears designed for cutting branches, plant stems, and shrubs. Non-slip ergonomic grip with safety lock.",
      mrp: 799,
      price: 499,
      images: [
        "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=500"
      ],
      category: "EQUIPMENTS",
      inStock: true,
      variants: []
    },
    {
      name: "Soil Nutrient Mix & Coco Peat (5kg)",
      description: "Enriched garden soil mix blended with organic compost, neem cake powder, vermicompost, and high absorption coco peat block.",
      mrp: 399,
      price: 249,
      images: [
        "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=500"
      ],
      category: "ACCESSORIES",
      inStock: true,
      variants: []
    },
    {
      name: "Bonsai Jade Tree Sapling",
      description: "A slow-growing succulent bonsai starter sapling. Very resilient and symbol of good luck and prosperity. Comes in a 4-inch nursery grow cup.",
      mrp: 299,
      price: 149,
      images: [
        "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&q=80&w=500"
      ],
      category: "SAPPLINGS",
      inStock: true,
      variants: []
    }
  ];

  for (const item of productsData) {
    await prisma.product.create({
      data: {
        storeId: store.id,
        name: item.name,
        description: item.description,
        mrp: item.mrp,
        price: item.price,
        images: item.images,
        category: item.category,
        inStock: item.inStock,
        variants: item.variants,
      },
    });
  }

  console.log("Products seeded.");

  // 5. Create active coupon
  await prisma.coupon.create({
    data: {
      code: "VATIKA20",
      description: "Get 20% discount on all purchases!",
      discount: 20,
      forNewUser: false,
      forMember: false,
      isPublic: true,
      expiresAt: new Date("2030-12-31"),
    },
  });

  console.log("Coupons seeded.");
  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
