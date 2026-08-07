import React from 'react';
import { 
  LuBook, 
  LuUser, 
  LuLayers, 
  LuTag, 
  LuHash, 
  LuAlignLeft, 
  LuX,
  LuCheck
} from 'react-icons/lu';
import './BookDetailModal.css';

const BookDetailModal = ({ isOpen, onClose, book }) => {
  if (!isOpen || !book) return null;

  return (
    <div className="detail-modal-overlay" onClick={onClose}>
      <div className="detail-modal-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Close Button */}
        <button className="detail-modal-close" onClick={onClose} title="Close">
          <LuX size={18} />
        </button>

        {/* Cover Image */}
        <div className="detail-cover-container">
          <img 
            src={book.imageSrc || book.image || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=300'} 
            alt={book.title} 
          />
        </div>

        {/* Full Details List */}
        <div className="detail-info-stack">
          
          {/* Book Title */}
          <div className="detail-info-row">
            <LuBook className="detail-row-icon" />
            <span className="detail-row-text title-text">Title: {book.title || 'No Title Provided'}</span>
          </div>

          {/* Author */}
          <div className="detail-info-row">
            <LuUser className="detail-row-icon" />
            <span className="detail-row-text">Author: {book.author || 'Unknown Author'}</span>
          </div>

          {/* Category */}
          <div className="detail-info-row">
            <LuTag className="detail-row-icon" />
            <span className="detail-row-text">Category: {book.genre || 'General'}</span>
          </div>

          {/* ISBN */}
          <div className="detail-info-row">
            <LuHash className="detail-row-icon" />
            <span className="detail-row-text">
              ISBN: {book.isbn ? book.isbn : 'N/A'}
            </span>
          </div>

          {/* Total Quantity */}
          <div className="detail-info-row">
            <LuLayers className="detail-row-icon" />
            <span className="detail-row-text">
              Total Quantity: <strong>{book.quantity ?? 0}</strong>
            </span>
          </div>

          {/* Available Quantity */}
          <div className="detail-info-row">
            <LuCheck className="detail-row-icon" />
            <span className="detail-row-text">
              Available Quantity: <strong>{book.available_quantity ?? book.quantity ?? 0}</strong>
            </span>
          </div>

          {/* Description */}
          <div className="detail-info-row description-row">
            <LuAlignLeft className="detail-row-icon" />
            <div className="detail-description-wrap">
              <span className="detail-row-text"><strong>Description:</strong></span>
              <p className="detail-description-text">
                {book.description ? book.description : 'No description available.'}
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default BookDetailModal;