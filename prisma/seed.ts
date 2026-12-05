import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const genres = [
  { name: "Science Fiction" },
  { name: "Fantasy" },
  { name: "Mystery" },
  { name: "History" },
];

const books = [
  { title: "Dune", author: "Frank Herbert", genre: "Science Fiction" },
  { title: "Neuromancer", author: "William Gibson", genre: "Science Fiction" },
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", genre: "Science Fiction" },
  { title: "Foundation", author: "Isaac Asimov", genre: "Science Fiction" },
  { title: "The Hobbit", author: "J. R. R. Tolkien", genre: "Fantasy" },
  { title: "A Wizard of Earthsea", author: "Ursula K. Le Guin", genre: "Fantasy" },
  { title: "The Name of the Wind", author: "Patrick Rothfuss", genre: "Fantasy" },
  { title: "Mistborn", author: "Brandon Sanderson", genre: "Fantasy" },
  { title: "The Hound of the Baskervilles", author: "Arthur Conan Doyle", genre: "Mystery" },
  { title: "The Big Sleep", author: "Raymond Chandler", genre: "Mystery" },
  { title: "The Murder of Roger Ackroyd", author: "Agatha Christie", genre: "Mystery" },
  { title: "Gone Girl", author: "Gillian Flynn", genre: "Mystery" },
  { title: "Guns, Germs, and Steel", author: "Jared Diamond", genre: "History" },
  { title: "The Silk Roads", author: "Peter Frankopan", genre: "History" },
  { title: "Sapiens", author: "Yuval Noah Harari", genre: "History" },
  { title: "A People's History of the United States", author: "Howard Zinn", genre: "History" },
];

const spaces = [
  { name: "Quiet study room", capacity: 4 },
  { name: "Group study room", capacity: 8 },
  { name: "Window reading desk", capacity: 1 },
];

async function main() {
  for (const genre of genres) {
    await prisma.genre.upsert({
      where: { name: genre.name },
      update: {},
      create: genre,
    });
  }

  for (const book of books) {
    const genre = await prisma.genre.findUniqueOrThrow({
      where: { name: book.genre },
    });

    await prisma.book.upsert({
      where: { title: book.title },
      update: {},
      create: {
        title: book.title,
        author: book.author,
        genreId: genre.id,
      },
    });
  }

  for (const space of spaces) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: { capacity: space.capacity, isActive: true },
      create: space,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });