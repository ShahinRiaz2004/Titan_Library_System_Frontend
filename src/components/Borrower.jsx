import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from './DashboardLayout';
import { 
  LuSearch, 
  LuPlus, 
  LuX, 
  LuUser, 
  LuPencil, 
  LuTrash2, 
  LuBook, 
  LuRotateCcw 
} from 'react-icons/lu';
import './Borrower.css';

const API_BASE_URL = "https://titan-library-api.onrender.com";

const Borrower = () => {
  const [activeTab, setActiveTab] = useState('borrowers');

  // Data States
  const [borrowers, setBorrowers] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Action Loading States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [returningId, setReturningId] = useState(null);

  // Modal Control States
  const [isAddBorrowerOpen, setIsAddBorrowerOpen] = useState(false);
  const [isEditBorrowerOpen, setIsEditBorrowerOpen] = useState(false);
  const [isIssueBookOpen, setIsIssueBookOpen] = useState(false);

  // Form States
  const [borrowerName, setBorrowerName] = useState('');
  const [editingBorrower, setEditingBorrower] = useState(null);
  const [newBorrowing, setNewBorrowing] = useState({ borrow_id: '', book_id: '' });

  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [borrowersRes, booksRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/borrowers`, getAuthConfig()).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/api/books`, getAuthConfig()).catch(() => ({ data: [] }))
      ]);

      let rawBorrowingsData = [];
      const borrowEndpoints = [
        `${API_BASE_URL}/api/books/active`,
        `${API_BASE_URL}/api/books/borrowOpration`,
        `${API_BASE_URL}/api/books/borrowOperation`
       
      ];

      for (const endpoint of borrowEndpoints) {
        try {
          const res = await axios.get(endpoint, {
            ...getAuthConfig(),
            validateStatus: (status) => status < 500
          });

          if (res.status === 200) {
            const data = res.data?.rows || res.data?.data || res.data;
            if (Array.isArray(data)) {
              rawBorrowingsData = data;
              break;
            }
          }
        } catch (e) {
          // Probe fallback
        }
      }

      const rawBorrowers = borrowersRes.data?.rows || borrowersRes.data?.data || borrowersRes.data || [];
      const rawBooks = booksRes.data?.rows || booksRes.data?.data || booksRes.data || [];

      setBorrowers(Array.isArray(rawBorrowers) ? rawBorrowers : []);
      setBooks(Array.isArray(rawBooks) ? rawBooks : []);
      setBorrowings(Array.isArray(rawBorrowingsData) ? rawBorrowingsData : []);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Safe Property Resolvers
  const getBookTitle = (item) => {
    if (item.book_title) return item.book_title;
    if (item.Book?.title) return item.Book.title;
    if (item.book?.title) return item.book.title;
    if (item.title) return item.title;
    const targetId = item.book_id || item.BookId;
    const found = books.find(b => String(b.id || b._id) === String(targetId));
    return found ? found.title : (targetId || 'Unknown Book');
  };

  const getBookCover = (item) => {
    if (item.book_cover) return item.book_cover;
    if (item.Book?.cover) return item.Book.cover;
    if (item.Book?.image) return item.Book.image;
    if (item.book?.cover) return item.book.cover;
    if (item.book?.image) return item.book.image;
    if (item.cover) return item.cover;
    if (item.image) return item.image;
    const targetId = item.book_id || item.BookId;
    const found = books.find(b => String(b.id || b._id) === String(targetId));
    return found ? (found.cover || found.image || found.cover_url || found.imageUrl) : null;
  };

  const getBorrowerName = (item) => {
    if (item.borrower_name) return item.borrower_name;
    if (item.Borrower?.name) return item.Borrower.name;
    if (item.Borrower?.full_name) return item.Borrower.full_name;
    if (item.borrower?.name) return item.borrower.name;
    if (item.name) return item.name;
    const targetId = item.borrow_id || item.borrower_id || item.BorrowerId;
    const found = borrowers.find(b => String(b.id || b._id) === String(targetId));
    return found ? (found.full_name || found.name) : (targetId || 'Unknown Borrower');
  };

  // Helper Rules
  const getBorrowerActiveCount = (borrowerId) => {
    return borrowings.filter(b => {
      const bId = b.borrow_id || b.borrower_id || b.BorrowerId || b.borrower?.id || b.borrower?._id;
      return String(bId) === String(borrowerId);
    }).length;
  };

  const getAvailableBookQuantity = (book) => {
    const bookId = String(book.id || book._id);
    const totalQuantity = Number(book.quantity || book.count || book.stock || 1);

    const currentlyBorrowedCount = borrowings.filter(b => {
      const bId = b.book_id || b.BookId || b.book?.id || b.book?._id;
      return String(bId) === bookId;
    }).length;

    return totalQuantity - currentlyBorrowedCount;
  };

  const availableBooks = books.filter(book => getAvailableBookQuantity(book) > 0);

  // Handlers
  const handleAddBorrower = async (e) => {
    e.preventDefault();
    if (!borrowerName.trim()) return;

    setIsSubmitting(true);
    const payload = { name: borrowerName.trim(), full_name: borrowerName.trim() };

    try {
      await axios.post(`${API_BASE_URL}/api/borrowers`, payload, getAuthConfig());
      setIsAddBorrowerOpen(false);
      setBorrowerName('');
      await fetchData();
    } catch (err) {
      console.error('Failed to add borrower:', err);
      alert('Could not add borrower.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditModal = (borrower) => {
    setEditingBorrower(borrower);
    setBorrowerName(borrower.full_name || borrower.name || '');
    setIsEditBorrowerOpen(true);
  };

  const handleUpdateBorrower = async (e) => {
    e.preventDefault();
    if (!editingBorrower || !borrowerName.trim()) return;

    setIsSubmitting(true);
    const id = editingBorrower.id || editingBorrower._id;
    const payload = { name: borrowerName.trim(), full_name: borrowerName.trim() };

    try {
      await axios.put(`${API_BASE_URL}/api/borrowers/${id}`, payload, getAuthConfig());
      setIsEditBorrowerOpen(false);
      setEditingBorrower(null);
      setBorrowerName('');
      await fetchData();
    } catch (err) {
      console.error('Failed to update borrower:', err);
      alert('Could not update borrower.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBorrower = async (id) => {
    if (!window.confirm('Are you sure you want to delete this borrower?')) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/borrowers/${id}`, getAuthConfig());
      await fetchData();
    } catch (err) {
      console.error('Failed to delete borrower:', err);
      alert('Could not delete borrower.');
    }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    if (!newBorrowing.borrow_id || !newBorrowing.book_id) {
      return alert('Please select both a borrower and a book.');
    }

    if (getBorrowerActiveCount(newBorrowing.borrow_id) >= 1) {
      return alert('Rules Violation: A borrower can only borrow 1 book at a time!');
    }

    setIsSubmitting(true);
    const payload = {
      book_id: String(newBorrowing.book_id),
      borrow_id: String(newBorrowing.borrow_id)
    };

    try {
      await axios.post(`${API_BASE_URL}/api/books/borrowOpration`, payload, getAuthConfig());
      alert('Book issued successfully!');
      setIsIssueBookOpen(false);
      setNewBorrowing({ borrow_id: '', book_id: '' });
      await fetchData();
    } catch (err) {
      console.error('Failed to issue book:', err);
      alert('Could not issue book.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnBook = async (borrowing) => {
    if (!window.confirm('Mark this book as returned?')) return;

    const rowId = borrowing.id || borrowing._id;
    setReturningId(rowId);

    const extractedBookId = borrowing.book_id || borrowing.BookId || borrowing.book?.id || borrowing.book?._id;
    const extractedBorrowId = borrowing.borrow_id || borrowing.borrower_id || borrowing.BorrowerId || borrowing.borrower?.id || borrowing.borrower?._id;

    const payload = {
  book_id: borrowing.book_id,
  borrow_id: String(borrowing.id)
};



    try {
      await axios.post(`${API_BASE_URL}/api/books/return`, payload, getAuthConfig());
      await fetchData();
    } catch (err) {
    console.log(err.response?.status);
    console.log(err.response?.data);
    console.log(err.response);

    console.error(err);
} finally {
      setReturningId(null);
    }
  };
  

  // Filters
  const filteredBorrowers = borrowers.filter(b => 
    (b.full_name || b.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBorrowings = borrowings.filter(b => {
    const title = getBookTitle(b).toLowerCase();
    const bName = getBorrowerName(b).toLowerCase();
    const query = searchQuery.toLowerCase();
    return title.includes(query) || bName.includes(query);
  });

  return (
    <DashboardLayout>
      <div className="readowl-dashboard-view">
        
        {/* Top Bar */}
        <div className="single-row-top-nav">
          <div className="segmented-tabs-capsule">
            <button
              onClick={() => setActiveTab('borrowers')}
              className={`tab-item ${activeTab === 'borrowers' ? 'active' : ''}`}
            >
              Borrower
            </button>
            <button
              onClick={() => setActiveTab('borrowings')}
              className={`tab-item ${activeTab === 'borrowings' ? 'active' : ''}`}
            >
              Borrowing
            </button>
          </div>

          <div className="cream-search-bar">
            <LuSearch className="search-icon" />
            <input 
              type="text" 
              placeholder={activeTab === 'borrowers' ? "Search by borrower name..." : "Search by title, borrower..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="top-nav-action-buttons">
            <button 
              className="brown-pill-btn" 
              onClick={() => { setBorrowerName(''); setIsAddBorrowerOpen(true); }}
            >
              <LuPlus />
              <span>Add Borrower</span>
            </button>

            <button 
              className="brown-pill-btn" 
              onClick={() => setIsIssueBookOpen(true)}
            >
              <LuPlus />
              <span>Borrow</span>
            </button>
          </div>
        </div>

        {/* Dynamic Display */}
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#5c4e40' }}>
            Loading records...
          </div>
        ) : (
          <div className="all-books-view-container" style={{ marginTop: '1.5rem' }}>
            
            {/* TAB 1: BORROWERS LIST */}
            {activeTab === 'borrowers' && (
              <>
                <div className="shelf-header">
                  <h2>Borrower List ({filteredBorrowers.length})</h2>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2d9cd', textAlign: 'left' }}>
                      <th style={{ padding: '0.85rem 1rem', color: '#5c4e40' }}>Borrower Name</th>
                      <th style={{ padding: '0.85rem 1rem', color: '#5c4e40' }}>Active Books</th>
                      <th style={{ padding: '0.85rem 1rem', color: '#5c4e40', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBorrowers.length === 0 ? (
                      <tr>
                        <td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: '#8c7b6c' }}>
                          No borrowers found. Click <strong>+ Add Borrower</strong> above.
                        </td>
                      </tr>
                    ) : (
                      filteredBorrowers.map((item) => {
                        const name = item.full_name || item.name || 'Unnamed Borrower';
                        const initial = name.charAt(0).toUpperCase();
                        const bId = item.id || item._id;
                        const activeCount = getBorrowerActiveCount(bId);

                        return (
                          <tr key={bId} style={{ borderBottom: '1px solid #f0eae1' }}>
                            <td style={{ padding: '0.85rem 1rem', verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{
                                  width: '36px',
                                  height: '36px',
                                  borderRadius: '50%',
                                  backgroundColor: '#7a6855',
                                  color: '#fff',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 'bold'
                                }}>
                                  {initial}
                                </div>
                                <span style={{ fontWeight: '600', color: '#333' }}>{name}</span>
                              </div>
                            </td>
                            <td style={{ padding: '0.85rem 1rem', verticalAlign: 'middle', color: '#666' }}>
                              {activeCount > 0 ? (
                                <span style={{ color: '#d9534f', fontWeight: 'bold' }}>1 Book Borrowed</span>
                              ) : (
                                <span style={{ color: '#5cb85c', fontWeight: '500' }}>0 Books (Eligible)</span>
                              )}
                            </td>
                            <td style={{ padding: '0.85rem 1rem', textAlign: 'right', verticalAlign: 'middle' }}>
                              <button 
                                onClick={() => handleOpenEditModal(item)}
                                title="Edit Borrower"
                                style={{ 
                                  background: 'none', 
                                  border: 'none', 
                                  color: '#7a6855', 
                                  cursor: 'pointer', 
                                  marginRight: '0.75rem' 
                                }}
                              >
                                <LuPencil size={18} />
                              </button>
                              <button 
                                onClick={() => handleDeleteBorrower(bId)}
                                title="Delete Borrower"
                                style={{ 
                                  background: 'none', 
                                  border: 'none', 
                                  color: '#d9534f', 
                                  cursor: 'pointer' 
                                }}
                              >
                                <LuTrash2 size={18} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </>
            )}

            {/* TAB 2: BORROWINGS LIST */}
            {activeTab === 'borrowings' && (
              <>
                <div className="shelf-header">
                  <h2>Borrowed Book({filteredBorrowings.length})</h2>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2d9cd', textAlign: 'left' }}>
                      <th style={{ padding: '0.85rem 1rem', color: '#5c4e40' }}>Book</th>
                      <th style={{ padding: '0.85rem 1rem', color: '#5c4e40' }}>Borrower</th>
                      <th style={{ padding: '0.85rem 1rem', color: '#5c4e40', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBorrowings.length === 0 ? (
                      <tr>
                        <td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: '#8c7b6c' }}>
                          No active book loans. Click <strong>+ Borrow</strong> to Borrow a book.
                        </td>
                      </tr>
                    ) : (
                      filteredBorrowings.map((item, index) => {
                        const rowId = item.id || item._id || index;
                        const isReturning = returningId === rowId;
                        const coverSrc = getBookCover(item);
                        const bookTitle = getBookTitle(item);
                        const borrowerName = getBorrowerName(item);

                        return (
                          <tr key={rowId} style={{ borderBottom: '1px solid #f0eae1' }}>
                            <td style={{ padding: '0.85rem 1rem', verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                {coverSrc ? (
                                  <img 
                                    src={coverSrc} 
                                    alt={bookTitle}
                                    style={{
                                      width: '42px',
                                      height: '56px',
                                      objectFit: 'cover',
                                      borderRadius: '4px',
                                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                    }}
                                  />
                                ) : (
                                  <div style={{
                                    width: '42px',
                                    height: '56px',
                                    borderRadius: '4px',
                                    backgroundColor: '#e6dfd5',
                                    color: '#7a6855',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <LuBook size={20} />
                                  </div>
                                )}
                                <span style={{ fontWeight: '600', color: '#333' }}>{bookTitle}</span>
                              </div>
                            </td>

                            <td style={{ padding: '0.85rem 1rem', verticalAlign: 'middle', color: '#4a3f35', fontWeight: '500' }}>
                              {borrowerName}
                            </td>

                            <td style={{ padding: '0.85rem 1rem', textAlign: 'right', verticalAlign: 'middle' }}>
                              <button 
                                onClick={() => handleReturnBook(item)}
                                disabled={isReturning}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  padding: '0.45rem 0.9rem',
                                  border: 'none',
                                  borderRadius: '6px',
                                  backgroundColor: isReturning ? '#a89c90' : '#7a6855',
                                  color: '#fff',
                                  cursor: isReturning ? 'not-allowed' : 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '500',
                                  transition: 'background-color 0.2s'
                                }}
                              >
                                <LuRotateCcw size={15} /> {isReturning ? 'Returning...' : 'Return'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </>
            )}

          </div>
        )}

        {/* MODAL 1: ADD BORROWER */}
        {isAddBorrowerOpen && (
          <div className="modal-backdrop">
            <div className="borrow-style-modal">
              <button className="modal-close-icon" onClick={() => setIsAddBorrowerOpen(false)}>
                <LuX size={18} />
              </button>

              <h2 className="modal-title">Add New Borrower</h2>

              <form onSubmit={handleAddBorrower} className="borrow-modal-form">
                <div className="underline-input-group">
                  <LuUser className="input-left-icon" />
                  <input
                    type="text"
                    required
                    placeholder="Borrower Name"
                    value={borrowerName}
                    onChange={(e) => setBorrowerName(e.target.value)}
                    autoFocus
                  />
                </div>

                <button type="submit" className="borrow-submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Borrower'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: EDIT BORROWER */}
        {isEditBorrowerOpen && (
          <div className="modal-backdrop">
            <div className="borrow-style-modal">
              <button className="modal-close-icon" onClick={() => setIsEditBorrowerOpen(false)}>
                <LuX size={18} />
              </button>

              <h2 className="modal-title">Edit Borrower</h2>

              <form onSubmit={handleUpdateBorrower} className="borrow-modal-form">
                <div className="underline-input-group">
                  <LuUser className="input-left-icon" />
                  <input
                    type="text"
                    required
                    placeholder="Borrower Name"
                    value={borrowerName}
                    onChange={(e) => setBorrowerName(e.target.value)}
                    autoFocus
                  />
                </div>

                <button type="submit" className="borrow-submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Updating...' : 'Update Borrower'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 3: ISSUE BOOK */}
        {isIssueBookOpen && (
          <div className="modal-backdrop">
            <div className="borrow-style-modal">
              <button className="modal-close-icon" onClick={() => setIsIssueBookOpen(false)}>
                <LuX size={18} />
              </button>

              <h2 className="modal-title">Borrow Book</h2>

              <form onSubmit={handleIssueBook} className="borrow-modal-form">
                <div className="underline-input-group">
                  <LuUser className="input-left-icon" />
                  <select
                    required
                    value={newBorrowing.borrow_id}
                    onChange={(e) => setNewBorrowing({ ...newBorrowing, borrow_id: e.target.value })}
                  >
                    <option value="">Select Borrower</option>
                    {borrowers.map((b) => {
                      const bId = b.id || b._id;
                      const hasBorrowed = getBorrowerActiveCount(bId) >= 1;
                      return (
                        <option key={bId} value={bId} disabled={hasBorrowed}>
                          {b.full_name || b.name} {hasBorrowed ? '(Already has a book borrowed)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="underline-input-group">
                  <LuBook className="input-left-icon" />
                  <select
                    required
                    value={newBorrowing.book_id}
                    onChange={(e) => setNewBorrowing({ ...newBorrowing, book_id: e.target.value })}
                  >
                    <option value="">Select Book</option>
                    {availableBooks.length === 0 ? (
                      <option disabled value="">No books currently available</option>
                    ) : (
                      availableBooks.map((bk) => {
                        const bkId = bk.id || bk._id;
                        const avail = getAvailableBookQuantity(bk);
                        return (
                          <option key={bkId} value={bkId}>
                            {bk.title} ({avail} available)
                          </option>
                        );
                      })
                    )}
                  </select>
                </div>

                <button type="submit" className="borrow-submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Borrowing...' : 'Borrow '}
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Borrower;