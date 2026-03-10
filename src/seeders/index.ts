import { connectDatabase, disconnectDatabase } from '../config/database';
import { User } from '../models/user.model';
import { Book } from '../models/book.model';

const SEED_USERS = [
  { firstName: 'Alice',   lastName: 'Johnson', email: 'alice.johnson@example.com',  phone: '+1-555-0101' },
  { firstName: 'Bob',     lastName: 'Martinez',email: 'bob.martinez@example.com',   phone: '+1-555-0102' },
  { firstName: 'Clara',   lastName: 'Osei',    email: 'clara.osei@example.com',     phone: null },
  { firstName: 'David',   lastName: 'Kim',     email: 'david.kim@example.com',      phone: '+1-555-0104' },
  { firstName: 'Evelyn',  lastName: 'Torres',  email: 'evelyn.torres@example.com',  phone: null },
];

const SEED_BOOKS = [
  // Robert C. Martin ("Uncle Bob") cluster
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    genre: 'Technology',
    publisher: 'Prentice Hall',
    publicationYear: 2008,
    description: 'A handbook of agile software craftsmanship — covers naming, functions, error handling, and refactoring principles every developer should master.',
    isAvailable: true,
  },
  {
    title: 'Clean Architecture',
    author: 'Robert C. Martin',
    isbn: '978-0134494166',
    genre: 'Technology',
    publisher: 'Prentice Hall',
    publicationYear: 2017,
    description: 'A guide to building robust, maintainable software systems using SOLID principles, component design, and layered architecture.',
    isAvailable: true,
  },
  {
    title: 'The Clean Coder',
    author: 'Robert C. Martin',
    isbn: '978-0137081073',
    genre: 'Technology',
    publisher: 'Prentice Hall',
    publicationYear: 2011,
    description: 'A code of conduct for professional programmers — covering discipline, practices, estimation, and how to say no with confidence.',
    isAvailable: true,
  },
  {
    title: 'Agile Software Development: Principles, Patterns, and Practices',
    author: 'Robert C. Martin',
    isbn: '978-0135974445',
    genre: 'Technology',
    publisher: 'Prentice Hall',
    publicationYear: 2002,
    description: 'A comprehensive guide to Agile development with UML, design patterns, and case studies in C++ and Java.',
    isAvailable: true,
  },
  // Other classics
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    isbn: '978-0135957059',
    genre: 'Technology',
    publisher: 'Addison-Wesley',
    publicationYear: 2019,
    description: 'From journeyman to master — pragmatic tips and philosophies on software craftsmanship and career growth.',
    isAvailable: true,
  },
  {
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    isbn: '978-0201633610',
    genre: 'Technology',
    publisher: 'Addison-Wesley',
    publicationYear: 1994,
    description: 'The foundational Gang of Four patterns book — 23 classic design patterns that form the vocabulary of object-oriented design.',
    isAvailable: true,
  },
  {
    title: 'Refactoring: Improving the Design of Existing Code',
    author: 'Martin Fowler',
    isbn: '978-0134757599',
    genre: 'Technology',
    publisher: 'Addison-Wesley',
    publicationYear: 2018,
    description: 'A comprehensive catalog of refactoring techniques with JavaScript examples to improve code structure without changing behaviour.',
    isAvailable: true,
  },
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0743273565',
    genre: 'Fiction',
    publisher: 'Scribner',
    publicationYear: 1925,
    description: 'A tale of the fabulously wealthy Jay Gatsby and his obsessive love for Daisy Buchanan, set against the backdrop of the Jazz Age.',
    isAvailable: true,
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    isbn: '978-0062316097',
    genre: 'Non-Fiction',
    publisher: 'Harper',
    publicationYear: 2015,
    description: 'An exploration of how Homo sapiens came to dominate the planet, covering biology, history, culture, and the possible future of our species.',
    isAvailable: true,
  },
  {
    title: 'Working Effectively with Legacy Code',
    author: 'Michael Feathers',
    isbn: '978-0131177055',
    genre: 'Technology',
    publisher: 'Prentice Hall',
    publicationYear: 2004,
    description: 'Strategies and techniques for safely changing difficult, untested legacy codebases — an essential toolkit for real-world developers.',
    isAvailable: true,
  },
];

const seed = async (): Promise<void> => {
  await connectDatabase();

  console.log('🌱 Seeding database...\n');

  await Promise.all([User.deleteMany({}), Book.deleteMany({})]);
  console.log('🗑️  Cleared existing users and books');

  const users = await User.insertMany(SEED_USERS);
  console.log(`\n👤 Seeded ${users.length} users:`);
  users.forEach((u) =>
    console.log(`   - ${u.firstName} ${u.lastName} <${u.email}>${u.phone ? ` | ${u.phone}` : ''} [${u._id}]`)
  );

  const books = await Book.insertMany(SEED_BOOKS);
  console.log(`\n📚 Seeded ${books.length} books:`);
  books.forEach((b) => console.log(`   - "${b.title}" by ${b.author} [${b._id}]`));

  console.log('\n✅ Seeding complete!\n');
  await disconnectDatabase();
};

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
