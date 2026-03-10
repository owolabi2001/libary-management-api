import { IBook } from '../models/book.model';
import { bookRepository, BookRepository } from '../repositories/book.repository';
import { BookSearchQuery, PaginatedResult, PaginationQuery } from '../types';

export class BookService {
  constructor(private readonly books: BookRepository) {}

  async createBook(data: Partial<IBook>): Promise<IBook> {
    const existing = await this.books.findByIsbn(data.isbn as string);
    if (existing) {
      throw new Error(`A book with ISBN "${data.isbn}" already exists`);
    }
    return this.books.create(data);
  }

  async getBookById(id: string): Promise<IBook> {
    const book = await this.books.findById(id);
    if (!book) throw new Error(`Book with ID "${id}" not found`);
    return book;
  }

  async getAllBooks(pagination: PaginationQuery): Promise<PaginatedResult<IBook>> {
    return this.books.paginate({}, pagination);
  }

  async searchBooks(query: BookSearchQuery): Promise<PaginatedResult<IBook>> {
    return this.books.search(query);
  }

  async updateBook(id: string, data: Partial<IBook>): Promise<IBook> {
    if (data.isbn) {
      const existing = await this.books.findByIsbn(data.isbn);
      if (existing && existing.id !== id) {
        throw new Error(`A book with ISBN "${data.isbn}" already exists`);
      }
    }

    const updated = await this.books.updateById(id, data);
    if (!updated) throw new Error(`Book with ID "${id}" not found`);
    return updated;
  }

  async deleteBook(id: string): Promise<void> {
    const deleted = await this.books.deleteById(id);
    if (!deleted) throw new Error(`Book with ID "${id}" not found`);
  }
}

export const bookService = new BookService(bookRepository);
