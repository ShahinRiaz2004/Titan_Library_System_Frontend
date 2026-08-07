import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from './DashboardLayout';
import BookDetailModal from './BookDetailModal'; 
import { LuBookOpen, LuPlus, LuCheck ,
  LuContact} from 'react-icons/lu';
import './Dashboard.css';

const API_BASE_URL = "https://titan-library-api.onrender.com";

const Dashboard = () => {
  const [selectedBook, setSelectedBook] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [books, setBooks] = useState([]);
  const [metrics, setMetrics] = useState({
    borrowedCount: 0,
    availableCount: 0,
    activeBorrowsCount: 0,
    membersCount: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

    let usersCount = 0;
    let fetchedBooks = [];

    // 1. Fetch Users
    try {
      const res = await axios.get(`${API_BASE_URL}/users`, config)
        .catch(() => axios.get(`${API_BASE_URL}/users`, config));
      
      const rawUsers = res.data?.users || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      usersCount = rawUsers.length;
    } catch {
      usersCount = 0;
    }

    // 2. Fetch Books & Calculate Metrics
    try {
      const res = await axios.get(`${API_BASE_URL}/api/books`, config);

      const rawBooks =
        res.data?.rows ||
        res.data?.books ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);

      fetchedBooks = rawBooks.map((book) => ({
        id: book.id || book._id,
        title: book.title || "Untitled",
        author: book.author || "Unknown Author",
        genre: book.category || book.genre || "General",
        imageSrc: book.cover_image || book.image || "/img1.jpg",
        quantity: Number(book.quantity || 0),
        available_quantity: Number(book.available_quantity || 0),
        isReading: false
      }));

    } catch (err) {
      fetchedBooks = [];
    }

    const totalBooksQuantity = fetchedBooks.reduce(
      (sum, b) => sum + b.quantity,
      0
    );

    const availableBooksQuantity = fetchedBooks.reduce(
      (sum, b) => sum + b.available_quantity,
      0
    );

    const borrowedBooksQuantity = Math.max(0, totalBooksQuantity - availableBooksQuantity);

    setMetrics({
      borrowedCount: borrowedBooksQuantity,
      availableCount: availableBooksQuantity,
      activeBorrowsCount: totalBooksQuantity,
      membersCount: usersCount
    });

    setBooks(fetchedBooks);
    setLoading(false);
  };

  const cardsData = [
    { id: 1, label: 'Borrowed Books', value: metrics.borrowedCount, iconColor: '#7a6855' },
    { id: 2, label: 'Available Books', value: metrics.availableCount, iconColor: '#4d7c5d' },
    { id: 3, label: 'Total Books', value: metrics.activeBorrowsCount, iconColor: '#968674' },
    { id: 4, label: 'Members', value: metrics.membersCount, iconColor: '#5c4e40' }
  ];

  const openBookDetails = (book) => {
    setSelectedBook(book);
    setIsDetailOpen(true);
  };

  const toggleReadingStatus = (e, bookId) => {
    e.stopPropagation();
    setBooks(prevBooks =>
      prevBooks.map(book =>
        book.id === bookId ? { ...book, isReading: !book.isReading } : book
      )
    );
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ padding: '3rem', textAlign: 'center', color: '#5c4e40' }}>
          Loading library data...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="readowl-dashboard-view">

        {/* Metric Cards */}
        <div className="metrics-row">
          {cardsData.map((card) => (
            <div key={card.id} className="metric-card">
              <div className="metric-icon-square" style={{ borderColor: card.iconColor }}>
                <LuBookOpen className="internal-card-icon" style={{ color: card.iconColor }} />
              </div>
              <div className="metric-info">
                <span className="metric-value">{card.value}</span>
                <span className="metric-label">{card.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* All Books Grid */}
        <div className="all-books-view-container">
          <div className="shelf-header">
            <h2>All Books ({books.length})</h2>
          </div>
          
          <div className="all-books-grid">
            {books.map((book) => (
              <div 
                key={book.id} 
                className="all-book-item-card"
                onClick={() => openBookDetails(book)}
              >
                <div className="all-book-cover-wrap">
                  <img src={book.imageSrc} alt={book.title} />
                  <button 
                    className={`cover-overlay-btn ${book.isReading ? 'is-active' : ''}`}
                    onClick={(e) => toggleReadingStatus(e, book.id)}
                  >
                    {book.isReading ? <LuCheck size={14} /> : <LuPlus size={14} />}
                  </button>
                </div>

                <div className="all-book-info">
                  <span className="all-book-title">{book.title}</span>
                  <span className="all-book-author">{book.author}</span>
                  {book.genre && <span className="genre-tag">{book.genre}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Book Detail Modal */}
        <BookDetailModal 
          isOpen={isDetailOpen} 
          onClose={() => setIsDetailOpen(false)} 
          book={selectedBook} 
        />

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;