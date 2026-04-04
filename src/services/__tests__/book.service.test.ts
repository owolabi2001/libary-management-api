import { BookService } from '../book.service';
import { BookRepository } from '../../repositories/book.repository';
import { IBook } from '../../models/book.model';
import { PaginatedResult } from '../../types';

// Mock the BookRepository
jest.mock('../../repositories/book.repository');

describe('BookService', () => {
  let bookService: BookService;
  let mockBookRepository: jest.Mocked<BookRepository>;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Create a mock repository
    mockBookRepository = new BookRepository() as jest.Mocked<BookRepository>;

    // Initialize BookService with mock repository
    bookService = new BookService(mockBookRepository);
  });

  // Helper function to create a test book
  const createTestBook = (overrides: Partial<IBook> = {}): Partial<IBook> => {
    return {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '978-0-7432-7356-5',
      genre: 'Fiction',
      publisher: 'Scribner',
      publicationYear: 1925,
      description: 'A classic American novel',
      isAvailable: true,
      ...overrides,
    };
  };

  describe('createBook', () => {
    it('should create a book successfully when ISBN is unique', async () => {
      const bookData = createTestBook();

      const expectedBook = {
        id: '1',
        ...bookData,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.findByIsbn.mockResolvedValue(null);
      mockBookRepository.create.mockResolvedValue(expectedBook);

      const result = await bookService.createBook(bookData);

      expect(mockBookRepository.findByIsbn).toHaveBeenCalledWith(bookData.isbn);
      expect(mockBookRepository.create).toHaveBeenCalledWith(bookData);
      expect(result).toEqual(expectedBook);
    });

    it('should throw error when ISBN already exists', async () => {
      const bookData = createTestBook();

      const existingBook = {
        id: '1',
        ...createTestBook({ title: 'Existing Book' }),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.findByIsbn.mockResolvedValue(existingBook);

      await expect(bookService.createBook(bookData)).rejects.toThrow(
        `A book with ISBN "${bookData.isbn}" already exists`
      );

      expect(mockBookRepository.findByIsbn).toHaveBeenCalledWith(bookData.isbn);
      expect(mockBookRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getBookById', () => {
    it('should return a book when found', async () => {
      const bookId = '1';
      const book = {
        id: bookId,
        ...createTestBook(),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.findById.mockResolvedValue(book);

      const result = await bookService.getBookById(bookId);

      expect(mockBookRepository.findById).toHaveBeenCalledWith(bookId);
      expect(result).toEqual(book);
    });

    it('should throw error when book is not found', async () => {
      const bookId = '999';
      mockBookRepository.findById.mockResolvedValue(null);

      await expect(bookService.getBookById(bookId)).rejects.toThrow(
        `Book with ID "${bookId}" not found`
      );

      expect(mockBookRepository.findById).toHaveBeenCalledWith(bookId);
    });
  });

  describe('getAllBooks', () => {
    it('should return paginated books', async () => {
      const pagination = { page: 1, limit: 10 };
      const books: IBook[] = [
        {
          id: '1',
          ...createTestBook(),
          createdAt: new Date(),
          updatedAt: new Date(),
        } as IBook,
        {
          id: '2',
          ...createTestBook({
            title: 'Book 2',
            author: 'Author 2',
            isbn: '123-456-789',
          }),
          createdAt: new Date(),
          updatedAt: new Date(),
        } as IBook,
      ];

      const paginatedResult: PaginatedResult<IBook> = {
        data: books,
        pagination: {
          total: 20,
          page: 1,
          limit: 10,
          totalPages: 2,
          hasNextPage: true,
          hasPrevPage: false,
        },
      };

      mockBookRepository.paginate.mockResolvedValue(paginatedResult);

      const result = await bookService.getAllBooks(pagination);

      expect(mockBookRepository.paginate).toHaveBeenCalledWith({}, pagination);
      expect(result).toEqual(paginatedResult);
      expect(result.data).toHaveLength(2);
    });

    it('should return empty paginated result when no books exist', async () => {
      const pagination = { page: 1, limit: 10 };
      const emptyResult: PaginatedResult<IBook> = {
        data: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };

      mockBookRepository.paginate.mockResolvedValue(emptyResult);

      const result = await bookService.getAllBooks(pagination);

      expect(result).toEqual(emptyResult);
      expect(result.data).toHaveLength(0);
    });
  });

  describe('searchBooks', () => {
    it('should search books successfully', async () => {
      const searchQuery = {
        title: 'Gatsby',
        page: 1,
        limit: 10,
      };

      const searchResults: PaginatedResult<IBook> = {
        data: [
          {
            id: '1',
            ...createTestBook(),
            createdAt: new Date(),
            updatedAt: new Date(),
          } as IBook,
        ],
        pagination: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };

      mockBookRepository.search.mockResolvedValue(searchResults);

      const result = await bookService.searchBooks(searchQuery);

      expect(mockBookRepository.search).toHaveBeenCalledWith(searchQuery);
      expect(result).toEqual(searchResults);
    });

    it('should return empty results when no books match search', async () => {
      const searchQuery = {
        title: 'Non-existent Book',
        page: 1,
        limit: 10,
      };

      const emptyResults: PaginatedResult<IBook> = {
        data: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };

      mockBookRepository.search.mockResolvedValue(emptyResults);

      const result = await bookService.searchBooks(searchQuery);

      expect(result).toEqual(emptyResults);
    });
  });

  describe('updateBook', () => {
    it('should update a book successfully', async () => {
      const bookId = '1';
      const updateData: Partial<IBook> = {
        title: 'Updated Title',
      };

      const updatedBook = {
        id: bookId,
        ...createTestBook({ title: 'Updated Title' }),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.updateById.mockResolvedValue(updatedBook);

      const result = await bookService.updateBook(bookId, updateData);

      expect(mockBookRepository.updateById).toHaveBeenCalledWith(bookId, updateData);
      expect(result).toEqual(updatedBook);
    });

    it('should update book with new ISBN if it is unique', async () => {
      const bookId = '1';
      const newIsbn = '978-0-1234-5678-9';
      const updateData: Partial<IBook> = {
        isbn: newIsbn,
      };

      const updatedBook = {
        id: bookId,
        ...createTestBook({ isbn: newIsbn }),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.findByIsbn.mockResolvedValue(null);
      mockBookRepository.updateById.mockResolvedValue(updatedBook);

      const result = await bookService.updateBook(bookId, updateData);

      expect(mockBookRepository.findByIsbn).toHaveBeenCalledWith(newIsbn);
      expect(mockBookRepository.updateById).toHaveBeenCalledWith(bookId, updateData);
      expect(result).toEqual(updatedBook);
    });

    it('should throw error when updating with existing ISBN of another book', async () => {
      const bookId = '1';
      const conflictingIsbn = '978-0-7432-7356-5';
      const updateData: Partial<IBook> = {
        isbn: conflictingIsbn,
      };

      const otherBook = {
        id: '2',
        ...createTestBook({ isbn: conflictingIsbn }),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.findByIsbn.mockResolvedValue(otherBook);

      await expect(bookService.updateBook(bookId, updateData)).rejects.toThrow(
        `A book with ISBN "${conflictingIsbn}" already exists`
      );

      expect(mockBookRepository.findByIsbn).toHaveBeenCalledWith(conflictingIsbn);
      expect(mockBookRepository.updateById).not.toHaveBeenCalled();
    });

    it('should allow updating with same ISBN for the same book', async () => {
      const bookId = '1';
      const sameIsbn = '978-0-7432-7356-5';
      const updateData: Partial<IBook> = {
        isbn: sameIsbn,
      };

      const existingBook = {
        id: bookId,
        ...createTestBook({ isbn: sameIsbn }),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.findByIsbn.mockResolvedValue(existingBook);
      mockBookRepository.updateById.mockResolvedValue(existingBook);

      const result = await bookService.updateBook(bookId, updateData);

      expect(mockBookRepository.updateById).toHaveBeenCalledWith(bookId, updateData);
      expect(result).toEqual(existingBook);
    });

    it('should throw error when book to update is not found', async () => {
      const bookId = '999';
      const updateData: Partial<IBook> = {
        title: 'Updated Title',
      };

      mockBookRepository.updateById.mockResolvedValue(null);

      await expect(bookService.updateBook(bookId, updateData)).rejects.toThrow(
        `Book with ID "${bookId}" not found`
      );

      expect(mockBookRepository.updateById).toHaveBeenCalledWith(bookId, updateData);
    });
  });

  describe('deleteBook', () => {
    it('should delete a book successfully', async () => {
      const bookId = '1';
      const deletedBook = {
        id: bookId,
        ...createTestBook(),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as IBook;

      mockBookRepository.deleteById.mockResolvedValue(deletedBook);

      await bookService.deleteBook(bookId);

      expect(mockBookRepository.deleteById).toHaveBeenCalledWith(bookId);
    });

    it('should throw error when book to delete is not found', async () => {
      const bookId = '999';

      mockBookRepository.deleteById.mockResolvedValue(null);

      await expect(bookService.deleteBook(bookId)).rejects.toThrow(
        `Book with ID "${bookId}" not found`
      );

      expect(mockBookRepository.deleteById).toHaveBeenCalledWith(bookId);
    });
  });
});
