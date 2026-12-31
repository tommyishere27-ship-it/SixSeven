import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Unsplash source images (hotlinked for demo/look-and-feel only — replace via admin).
const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=900&auto=format&fit=crop`;

const products = [
  {
    name: "Blackout Oversized Tee",
    category: "tees",
    price: 3900,
    sizes: ["S", "M", "L", "XL", "2XL"],
    colors: ["Black"],
    featured: true,
    images: ["1789110854055-fc924935fd09"],
    description: "Heavyweight cotton tee with a dropped shoulder and a wide, boxy body.",
  },
  {
    name: "Boxy Pocketless Tee",
    category: "tees",
    price: 4200,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black"],
    featured: true,
    images: ["1778759335271-91d85dacaf96"],
    description: "Plain, thick and cut square. Nothing on it, nothing missing.",
  },
  {
    name: "Deep Teal Tee",
    category: "tees",
    price: 3600,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Teal"],
    featured: false,
    images: ["1571455786673-9d9d6c194f90"],
    description: "Midweight crew neck in a dark teal that reads black until the light hits.",
  },
  {
    name: "Rust Pullover Hoodie",
    category: "hoodies",
    price: 8900,
    sizes: ["S", "M", "L", "XL", "2XL"],
    colors: ["Chocolate"],
    featured: true,
    images: ["1578768079052-aa76e52ff62e"],
    description: "Brushed-back fleece with a deep hood and a kangaroo pocket.",
  },
  {
    name: "Stone Pullover Hoodie",
    category: "hoodies",
    price: 8900,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Tan"],
    featured: true,
    images: ["1564557287817-3785e38ec1f5"],
    description: "Washed-out stone fleece, relaxed through the body with ribbed cuffs.",
  },
  {
    name: "Sand Heavy Hoodie",
    category: "hoodies",
    price: 9800,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Khaki"],
    featured: false,
    images: ["1685328403732-64be6bb9d112"],
    description: "The thick one. Heavy fleece, oversized fit, flat drawcords.",
  },
  {
    name: "Black Cargo Pants",
    category: "bottoms",
    price: 7900,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black"],
    featured: true,
    images: ["1552902865-b72c031ac5ea"],
    description: "Tapered cargos with side pockets and a cuffed ankle.",
  },
  {
    name: "Lavender Cargo Joggers",
    category: "bottoms",
    price: 7400,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Lavender"],
    featured: true,
    images: ["1789110520465-efc5ff05c95e"],
    description: "Drawstring waist, flap pockets, elastic hem.",
  },
  {
    name: "Parachute Pants",
    category: "bottoms",
    price: 8200,
    sizes: ["S", "M", "L"],
    colors: ["Black"],
    featured: false,
    images: ["1783012687000-26e994270984"],
    description: "Wide, light and loud when you walk.",
  },
  {
    name: "Black Rib Beanie",
    category: "accessories",
    price: 2400,
    sizes: [],
    colors: ["Black"],
    featured: true,
    images: ["1606453860825-29443dab3893"],
    description: "Chunky rib knit with a deep fold.",
  },
  {
    name: "Maroon Rib Beanie",
    category: "accessories",
    price: 2400,
    sizes: [],
    colors: ["Maroon"],
    featured: true,
    images: ["1614611760955-16fc28521797"],
    description: "Same rib, more colour.",
  },
];

async function main() {
  await prisma.product.deleteMany();
  for (const p of products) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    await prisma.product.create({
      data: {
        slug,
        name: p.name,
        description: p.description,
        price: p.price,
        category: p.category,
        sizes: JSON.stringify(p.sizes),
        colors: JSON.stringify(p.colors),
        images: JSON.stringify(p.images.map(img)),
        featured: p.featured,
        active: true,
        stock: 20,
      },
    });
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
