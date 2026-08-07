import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from './DashboardLayout';
import BookDetailModal from './BookDetailModal'; 
import { 
  LuSearch, 
  LuPlus, 
  LuPencil, 
  LuTrash2, 
  LuBook, 
  LuHash, 
  LuX,
  LuFolderPlus,
  LuImage,
  LuUser,
  LuTag,
  LuAlignLeft
} from 'react-icons/lu';
import './Books.css';

export const initialCategorizedBooks = {};
export const initialBooksData = [];

const API_BASE_URL = "https://titan-library-api.onrender.com";

const Books = () => {
  const [allBooks, setAllBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [selectedBook, setSelectedBook] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Shelves');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  
  // Category State
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryNameInput, setCategoryNameInput] = useState('');

  // Book Form State
  const [editingBookId, setEditingBookId] = useState(null);
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    isbn: '',
    category_id: '',
    quantity: 1,
    available_quantity: 1,
    description: '',
    imageSrc: ''
  });

  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  // --- 1. Fetch Categories & Books ---
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/categories`, getAuthConfig())
        .catch(() => axios.get(`${API_BASE_URL}/categories`, getAuthConfig()));
      
      const rawCategories = res.data?.rows || res.data?.categories || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      
      return rawCategories.map(cat => ({
        id: cat.id || cat._id,
        name: cat.name || cat.title || 'General'
      }));
    } catch (err) {
      console.error("Error fetching categories:", err);
      return [];
    }
  };

  const fetchBooks = async (categoryMap = {}) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/books`, getAuthConfig())
        .catch(() => axios.get(`${API_BASE_URL}/books`, getAuthConfig()));
      
      const rawBooks = res.data?.rows || res.data?.books || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      
      const formattedBooks = rawBooks.map(book => ({
        id: book.id || book._id,
        title: book.title || 'Untitled',
        author: book.author || 'Unknown Author',
        isbn: book.isbn || '',
        category_id: book.category_id || '',
        genre: categoryMap[book.category_id] || 'General',
        imageSrc: book.cover_image || book.image || '',
        quantity: Number(book.quantity || 0),
        available_quantity: Number(book.available_quantity ?? book.quantity ?? 0),
        description: book.description || ''
      }));

      setAllBooks(formattedBooks);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

  const fetchInitialData = async () => {
    setLoading(true);
    const fetchedCategories = await fetchCategories();
    setCategories(fetchedCategories);

    if (fetchedCategories.length > 0) {
      setNewBook(prev => ({ ...prev, category_id: fetchedCategories[0].id }));
    }

    const map = {};
    fetchedCategories.forEach(cat => {
      map[cat.id] = cat.name;
    });

    await fetchBooks(map);
    setLoading(false);
  };

  const refreshData = async () => {
    const fetchedCategories = await fetchCategories();
    setCategories(fetchedCategories);

    const map = {};
    fetchedCategories.forEach(cat => {
      map[cat.id] = cat.name;
    });

    await fetchBooks(map);
  };

  // Synchronize Total and Available Quantity simultaneously
  const handleQuantityChange = (val) => {
    const qty = Number(val);
    setNewBook(prev => ({
      ...prev,
      quantity: qty,
      available_quantity: qty // Updates both simultaneously
    }));
  };

  // --- 2. Add / Edit Book Submit ---
  const handleAddBookSubmit = async (e) => {
    e.preventDefault();
    if (!newBook.title) return alert('Please enter a book title');

    const bookPayload = {
      title: newBook.title,
      author: newBook.author || 'Unknown',
      isbn: newBook.isbn || '',
      quantity: Number(newBook.quantity),
      available_quantity: Number(newBook.quantity), // Both active and total amounts updated
      description: newBook.description || '',
      cover_image: newBook.imageSrc || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300',
      category_id: newBook.category_id || (categories[0]?.id || '')
    };

    try {
      if (editingBookId) {
        // Edit Book
        await axios.patch(`${API_BASE_URL}/api/books/${editingBookId}`, bookPayload, getAuthConfig())
          .catch(() => axios.patch(`${API_BASE_URL}/books/${editingBookId}`, bookPayload, getAuthConfig()));
        alert("Book updated successfully!");
      } else {
        // Add New Book
        await axios.post(`${API_BASE_URL}/api/books`, bookPayload, getAuthConfig())
          .catch(() => axios.post(`${API_BASE_URL}/books`, bookPayload, getAuthConfig()));
        alert("Book added successfully!");
      }
      
      await refreshData();
      closeAddModal();
    } catch (err) {
      console.error("Error saving book:", err);
      alert("Failed to save book.");
    }
  };

  // --- 3. Delete Book ---
  const handleDelete = async (e, bookId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this book?")) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/books/${bookId}`, getAuthConfig())
        .catch(() => axios.delete(`${API_BASE_URL}/books/${bookId}`, getAuthConfig()));
      
      setAllBooks(prev => prev.filter(b => b.id !== bookId));
    } catch (err) {
      console.error("Error deleting book:", err);
      alert("Failed to delete book.");
    }
  };

  // --- 4. Open Edit Modal ---
  const handleEdit = (e, book) => {
    e.stopPropagation();
    setEditingBookId(book.id);
    setNewBook({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      category_id: book.category_id || (categories[0]?.id || ''),
      quantity: book.quantity ?? 1,
      available_quantity: book.quantity ?? 1, // Synced with quantity
      description: book.description || '',
      imageSrc: book.imageSrc || ''
    });
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setEditingBookId(null);
    setNewBook({ 
      title: '', 
      author: '', 
      isbn: '', 
      category_id: categories[0]?.id || '', 
      quantity: 1, 
      available_quantity: 1, 
      description: '', 
      imageSrc: '' 
    });
  };

  // --- 5. Category Management (Add, Edit, Delete) ---
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryNameInput.trim()) return;

    try {
      if (editingCategoryId) {
        await axios.patch(`${API_BASE_URL}/api/categories/${editingCategoryId}`, { name: categoryNameInput }, getAuthConfig())
          .catch(() => axios.patch(`${API_BASE_URL}/categories/${editingCategoryId}`, { name: categoryNameInput }, getAuthConfig()));
        alert("Category updated!");
      } else {
        const res = await axios.post(`${API_BASE_URL}/api/categories`, { name: categoryNameInput }, getAuthConfig())
          .catch(() => axios.post(`${API_BASE_URL}/categories`, { name: categoryNameInput }, getAuthConfig()));
        
        const createdCategory = res.data?.category || res.data?.data || res.data;
        if (createdCategory?.id) {
          setNewBook(prev => ({ ...prev, category_id: createdCategory.id }));
        }
        alert("Category added!");
      }

      setCategoryNameInput('');
      setEditingCategoryId(null);
      await refreshData();
    } catch (err) {
      console.error("Error saving category:", err);
      alert("Failed to save category.");
    }
  };

  const handleStartEditCategory = (category) => {
    setEditingCategoryId(category.id);
    setCategoryNameInput(category.name);
  };

  const handleCancelCategoryEdit = () => {
    setEditingCategoryId(null);
    setCategoryNameInput('');
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/categories/${categoryId}`, getAuthConfig())
        .catch(() => axios.delete(`${API_BASE_URL}/categories/${categoryId}`, getAuthConfig()));
      
      if (editingCategoryId === categoryId) {
        handleCancelCategoryEdit();
      }
      await refreshData();
    } catch (err) {
      console.error("Error deleting category:", err);
      alert("Failed to delete category.");
    }
  };

  const openBookDetails = (book) => {
    setSelectedBook(book);
    setIsDetailOpen(true);
  };

  const filteredAllBooks = allBooks.filter((book) =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (book.isbn && book.isbn.toLowerCase().includes(searchQuery.toLowerCase())) ||
    book.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryNames = [...new Set([...categories.map(c => c.name), 'General'])];

  const categorizedBooks = categoryNames.reduce((acc, catName) => {
    acc[catName] = filteredAllBooks.filter(b => b.genre === catName);
    return acc;
  }, {});

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ padding: '3rem', textAlign: 'center', color: '#5c4e40' }}>
          Loading books catalog...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div dir="ltr" className="readowl-dashboard-view">
        
        {/* Top Bar Navigation */}
        <div className="dashboard-top-nav">
          <div className="filter-pills-group">
            <button 
              className={`pill-btn ${activeTab === 'Shelves' ? 'active' : ''}`}
              onClick={() => setActiveTab('Shelves')}
            >
              Category Shelves
            </button>
            <button 
              className={`pill-btn ${activeTab === 'All Books' ? 'active' : ''}`}
              onClick={() => setActiveTab('All Books')}
            >
              All Books ({filteredAllBooks.length})
            </button>
          </div>

          <div className="cream-search-bar">
            <LuSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by title, author, ISBN, or genre..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button 
            className="add-book-pill-btn" 
            style={{ backgroundColor: '#7a6855' }} 
            onClick={() => {
              setEditingCategoryId(null);
              setCategoryNameInput('');
              setIsCategoryModalOpen(true);
            }}
          >
            <span>Manage Categories</span>
          </button>

          <button className="add-book-pill-btn" onClick={() => setIsAddModalOpen(true)}>
            <LuPlus />
            <span>Add Book</span>
          </button>
        </div>

        {/* Views Switcher */}
        {activeTab === 'Shelves' ? (
          <div className="shelves-view-container">
            {Object.entries(categorizedBooks).map(([category, books]) => {
              if (books.length === 0) return null;
              return (
                <div key={category} className="shelf-category">
                  <div className="shelf-header">
                    <h2>{category}</h2>
                    <span className="category-count">{books.length} Titles</span>
                  </div>
                  
                  <div className="books-on-shelf">
                    {books.map((book) => (
                      <div key={book.id} className="golden-book-card">
                        <div className="book-cover-container" onClick={() => openBookDetails(book)}>
                          <img src={book.imageSrc || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300'} alt={book.title} />
                          
                          <div className="overlay-actions">
                            <button 
                              className="overlay-btn edit-btn" 
                              title="Edit Book"
                              onClick={(e) => handleEdit(e, book)}
                            >
                              <LuPencil size={13} />
                            </button>
                            <button 
                              className="overlay-btn delete-btn" 
                              title="Delete Book"
                              onClick={(e) => handleDelete(e, book.id)}
                            >
                              <LuTrash2 size={13} />
                            </button>
                          </div>
                          <span className="qty-badge">Qty: {book.quantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="wooden-shelf-bar"></div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="all-books-view-container">
            <div className="shelf-header">
              <h2>All Books Catalog ({filteredAllBooks.length})</h2>
            </div>
            <div className="all-books-grid">
              {filteredAllBooks.map((book) => (
                <div key={book.id} className="all-book-item-card">
                  <div className="all-book-cover-wrap" onClick={() => openBookDetails(book)}>
                    <img src={book.imageSrc || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300'} alt={book.title} />
                    
                    <div className="overlay-actions">
                      <button 
                        className="overlay-btn edit-btn" 
                        title="Edit Book"
                        onClick={(e) => handleEdit(e, book)}
                      >
                        <LuPencil size={13} />
                      </button>
                      <button 
                        className="overlay-btn delete-btn" 
                        title="Delete Book"
                        onClick={(e) => handleDelete(e, book.id)}
                      >
                        <LuTrash2 size={13} />
                      </button>
                    </div>
                    <span className="qty-badge">Qty: {book.quantity}</span>
                  </div>
                  <div className="all-book-info">
                    <span className="all-book-title">{book.title}</span>
                    <span className="all-book-author">{book.author}</span>
                    <span className="genre-tag">{book.genre}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Book Detail Modal */}
        <BookDetailModal 
          isOpen={isDetailOpen} 
          onClose={() => setIsDetailOpen(false)} 
          book={selectedBook} 
        />

        {/* Add / Edit Book Modal */}
        {isAddModalOpen && (
          <div className="modal-backdrop" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="borrow-style-modal" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
              <button className="modal-close-icon" onClick={closeAddModal}>
                <LuX size={18} />
              </button>

              <h2 className="modal-title">{editingBookId ? 'Edit Book' : 'Add New Book'}</h2>

              <form onSubmit={handleAddBookSubmit} className="borrow-modal-form">
                
                {/* Input 1: Book Title */}
                <div className="underline-input-group">
                  <LuBook className="input-left-icon" />
                  <input
                    type="text"
                    required
                    placeholder="Book Title"
                    value={newBook.title}
                    onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  />
                </div>

                {/* Input 2: Quantity (Updates Active & Total amount simultaneously) */}
                <div className="underline-input-group">
                  <LuHash className="input-left-icon" />
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Book Quantity"
                    value={newBook.quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                  />
                </div>

                {/* Additional inputs only shown when ADDING a new book */}
                {!editingBookId && (
                  <>
                    <div className="underline-input-group">
                      <LuUser className="input-left-icon" />
                      <input
                        type="text"
                        placeholder="Author Name"
                        value={newBook.author}
                        onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                      />
                    </div>

                    <div className="underline-input-group">
                      <LuTag className="input-left-icon" />
                      <select
                        value={newBook.category_id}
                        onChange={(e) => setNewBook({ ...newBook, category_id: e.target.value })}
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="underline-input-group">
                      <LuImage className="input-left-icon" />
                      <input
                        type="url"
                        placeholder="Cover Image URL"
                        value={newBook.imageSrc}
                        onChange={(e) => setNewBook({ ...newBook, imageSrc: e.target.value })}
                      />
                    </div>

                    <div className="underline-input-group">
                      <LuAlignLeft className="input-left-icon" />
                      <textarea
                        placeholder="Short Description..."
                        rows={2}
                        style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', paddingLeft: '8px' }}
                        value={newBook.description}
                        onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {/* Synced Quantity Preview */}
                <div style={{ backgroundColor: '#f9f6f0', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', color: '#666', marginBottom: '10px' }}>
                  <span>Active & Total Quantity: <strong>{newBook.quantity}</strong> (Updated simultaneously)</span>
                </div>

                <button type="submit" className="borrow-submit-btn">
                  {editingBookId ? 'Save Changes' : 'Add to Library'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Categories Manager Modal (List, Add, Edit & Delete) */}
        {isCategoryModalOpen && (
          <div className="modal-backdrop" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="borrow-style-modal" style={{ minHeight: 'auto', paddingBottom: '2rem', maxWidth: '450px' }}>
              <button className="modal-close-icon" onClick={() => setIsCategoryModalOpen(false)}>
                <LuX size={18} />
              </button>

              <h2 className="modal-title">Categories Management</h2>

              {/* Add / Edit Category Form */}
              <form onSubmit={handleCategorySubmit} className="borrow-modal-form" style={{ marginBottom: '1.5rem' }}>
                <div className="underline-input-group">
                  <LuFolderPlus className="input-left-icon" />
                  <input
                    type="text"
                    required
                    placeholder={editingCategoryId ? "New Category Name" : "Add New Category (e.g. Science)"}
                    value={categoryNameInput}
                    onChange={(e) => setCategoryNameInput(e.target.value)}
                  />
                </div>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="submit" className="borrow-submit-btn" style={{ flex: 1 }}>
                    {editingCategoryId ? 'Update Category' : 'Add Category'}
                  </button>
                  {editingCategoryId && (
                    <button 
                      type="button" 
                      onClick={handleCancelCategoryEdit}
                      className="borrow-submit-btn" 
                      style={{ backgroundColor: '#999', width: 'auto' }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* Categories List with Edit & Delete */}
              <div style={{ maxHeight: '220px', overflowY: 'auto', borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#666' }}>Existing Categories:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {categories.map((cat) => (
                    <div 
                      key={cat.id} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        backgroundColor: '#f5f0e6',
                        borderRadius: '6px'
                      }}
                    >
                      <span style={{ fontWeight: 500, fontSize: '0.95rem' }}>{cat.name}</span>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          type="button"
                          title="Edit Category"
                          onClick={() => handleStartEditCategory(cat)}
                          style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#6b5138' }}
                        >
                          <LuPencil size={15} />
                        </button>
                        <button
                          type="button"
                          title="Delete Category"
                          onClick={() => handleDeleteCategory(cat.id)}
                          style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#c0392b' }}
                        >
                          <LuTrash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Books;