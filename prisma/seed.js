const bcrypt = require("bcrypt");
const { PrismaClient, Role } = require("@prisma/client");

const prisma = new PrismaClient();

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function main() {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "Admin@12345";
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

  const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN, passwordHash, name: "Admin" },
    create: {
      email: adminEmail,
      passwordHash,
      name: "Admin",
      role: Role.ADMIN,
    },
  });

  const categories = [
    { name: "Electronics", description: "Devices and gadgets" },
    { name: "Fashion", description: "Clothing and accessories" },
    { name: "Home", description: "Home and kitchen products" },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: slugify(category.name) },
      update: { description: category.description, name: category.name },
      create: {
        name: category.name,
        slug: slugify(category.name),
        description: category.description,
      },
    });
  }

  const electronics = await prisma.category.findUnique({
    where: { slug: "electronics" },
    select: { id: true },
  });

  if (electronics) {
    const sampleProducts = [
      {
        name: "Wireless Headphones",
        description: "Noise-cancelling over-ear headphones",
        price: 149.99,
        stock: 50,
      },
      {
        name: "Smart Watch",
        description: "Fitness tracking and notifications",
        price: 199.99,
        stock: 40,
      },
    ];

    for (const product of sampleProducts) {
      await prisma.product.upsert({
        where: { slug: slugify(product.name) },
        update: {
          description: product.description,
          price: product.price,
          stock: product.stock,
          categoryId: electronics.id,
        },
        create: {
          ...product,
          slug: slugify(product.name),
          categoryId: electronics.id,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed completed successfully.");
  })
  .catch(async (error) => {
    await prisma.$disconnect();
    console.error(error);
    process.exit(1);
  });
