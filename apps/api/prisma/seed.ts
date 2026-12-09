import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PostStatus, PrismaClient, Role } from "../generated/prisma/client";
import * as bcrypt from "bcrypt";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
});

const CATEGORIES = [
  {
    name: "Engineering",
    slug: "engineering",
    description: "How the platform is built.",
  },
  { name: "Design", slug: "design", description: "Interfaces that glow." },
  {
    name: "Performance",
    slug: "performance",
    description: "Milliseconds matter.",
  },
];

const TAGS = [
  "Next.js",
  "NestJS",
  "Prisma",
  "PostgreSQL",
  "Tailwind",
  "Swagger",
];

const POSTS = [
  {
    title: "Neon glow without the jank",
    excerpt:
      "Additive blending is cheap because it never needs a real blur — with two tricks you can keep the effect crisp.",
    category: "design",
    tags: ["Tailwind", "Next.js"],
    content: `## Why the glow feels expensive

A neon border is usually a box-shadow with a large blur radius. On a 4K monitor that blur is recomputed while you scroll.

## The cheap recipe

\`\`\`css
.neon {
  box-shadow: 0 0 0 1px rgb(255 0 128 / 60%), 0 0 24px -6px rgb(255 0 128 / 55%);
}
\`\`\`

Keep the blur radius small and negative-spread it. The eye fills in the rest.`,
  },
  {
    title: "Why I moved the API to NestJS",
    excerpt:
      "Express gives you freedom; NestJS gives you a place for everything. Here is the structure this blog runs on.",
    category: "engineering",
    tags: ["NestJS", "Prisma", "PostgreSQL"],
    content: `## Modules are the answer

Every feature owns its module, controller, service and DTOs.

| Layer | Job |
| --- | --- |
| Controller | HTTP only |
| Service | Business rules |
| Prisma | Data access |

If a controller has an \`if\`, it belongs in a service.`,
  },
  {
    title: "Ship a real reading time estimate",
    excerpt:
      "221 words per minute is a lie if the article is 300 lines of code. Strip fences, then count.",
    category: "performance",
    tags: ["Next.js", "NestJS"],
    content: `## The algorithm

1. Remove fenced code blocks.
2. Remove inline code.
3. Count words, divide by 220.

\`\`\`ts
const words = markdown.replace(/\`\`\`[\\s\\S]*?\`\`\`/g, '').split(/\\s+/).length;
\`\`\``,
  },
];

async function main() {
  console.log("🌱 Seeding…");

  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL ?? "[email protected]"
  ).toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Ada Lovelace",
      role: Role.ADMIN,
      passwordHash,
      bio: "Building neon things at night.",
    },
  });

  for (const c of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }
  for (const name of TAGS) {
    await prisma.tag.upsert({
      where: { slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
      update: {},
      create: { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
    });
  }

  const categories = await prisma.category.findMany();
  const tags = await prisma.tag.findMany();

  for (const [index, p] of POSTS.entries()) {
    const slug = p.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const category = categories.find((c) => c.slug === p.category);
    await prisma.post.upsert({
      where: { slug },
      update: {},
      create: {
        title: p.title,
        slug,
        excerpt: p.excerpt,
        content: p.content,
        status: PostStatus.PUBLISHED,
        publishedAt: new Date(Date.now() - index * 86_400_000),
        views: Math.floor(Math.random() * 400) + 40,
        readingTime: Math.max(
          1,
          Math.round(p.content.split(/\s+/).length / 220),
        ),
        authorId: admin.id,
        categoryId: category?.id,
        tags: {
          connect: tags
            .filter((t) => p.tags.includes(t.name))
            .map((t) => ({ id: t.id })),
        },
      },
    });
  }

  const posts = await prisma.post.findMany({ take: 2 });
  for (const post of posts) {
    const existing = await prisma.comment.findFirst({
      where: { postId: post.id },
    });
    if (existing) continue;
    await prisma.comment.create({
      data: {
        content:
          "Bookmarked. The blur-radius trick alone saved me 3ms per frame.",
        postId: post.id,
        authorId: admin.id,
      },
    });
  }

  console.log(
    `✅ Seeded ${CATEGORIES.length} categories, ${TAGS.length} tags, ${POSTS.length} posts`,
  );
  console.log(`   Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
