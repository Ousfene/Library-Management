import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './BookSearch.css';

export default function BookSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [requestModal, setRequestModal] = useState(false);
  const requestedTitleRef = useRef('');

  useEffect(() => {
    if (searchTerm.length > 2) {
      fetchBooks();
    } else {
      setBooks([]);
    }
  }, [searchTerm]);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost/library/api/books/search.php?query=${searchTerm}`);
      if (!response.ok) throw new Error('Failed to fetch books');
      const data = await response.json();
      setBooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      const response = await fetch('http://localhost/library/api/books/borrow.php', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ book_id: bookId }),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'Borrow failed');

      fetchBooks(); // Refresh after borrowing
      alert(`Book borrowed successfully! Due date: ${result.due_date}`);
    } catch (error) {
      alert(error.message);
    }
  };

  const openRequestModal = (title = '') => {
    requestedTitleRef.current = title;
    setRequestModal(true);
  };

  const RequestModal = () => {
    const [localRequestData, setLocalRequestData] = useState({
      title: requestedTitleRef.current,
      author: ''
    });

    const handleSubmit = async () => {
      try {
        const response = await fetch('http://localhost/library/api/books/request.php', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(localRequestData),
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error || 'Request failed');

        alert(result.message || 'Request submitted successfully!');
        setRequestModal(false);
      } catch (error) {
        alert(error.message);
      }
    };

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <h3>Request a Book</h3>
          <div className="form-group">
            <label>Title*</label>
            <input
              type="text"
              value={localRequestData.title}
              onChange={(e) => setLocalRequestData({...localRequestData, title: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Author</label>
            <input
              type="text"
              value={localRequestData.author}
              onChange={(e) => setLocalRequestData({...localRequestData, author: e.target.value})}
            />
          </div>
          <div className="modal-actions">
            <button onClick={() => setRequestModal(false)}>Cancel</button>
            <button onClick={handleSubmit}>Submit Request</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="book-search-container">
      <header className="search-header">
        <h1>Book Search</h1>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchBooks}>Search</button>
        </div>
      </header>

      <main className="search-results">
        {loading && <p className="loading">Loading books...</p>}
        {error && <p className="error">Error: {error}</p>}

        {!loading && !error && (
          <>
            {books.length > 0 ? (
              <div className="book-grid">
                {books.map((book) => (
                  <div key={book.id} className="book-card">
                    <h3>{book.title}</h3>
                    <p className="author">by {book.author}</p>
                    <p className="isbn">ISBN: {book.isbn}</p>

                    <div className="status-container">
                      <span className={`status ${book.status.toLowerCase()}`}>
                        {book.status}
                      </span>
                      {book.due_date && (
                        <p className="due-date">Available after: {new Date(book.due_date).toLocaleDateString()}</p>
                      )}
                    </div>

                    {book.status === 'available' && (
                      <button
                        className="borrow-btn"
                        onClick={() => handleBorrow(book.id)}
                      >
                        Borrow
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              searchTerm.length > 0 && (
                <div className="no-results">
                  <p>No books found matching your search.</p>
                  <button
                    className="request-btn"
                    onClick={() => openRequestModal(searchTerm)}
                  >
                    Do you want to REQUEST PURCHASE this <b>Book</b>?
                  </button>
                </div>
              )
            )}
          </>
        )}
      </main>

      {requestModal && <RequestModal />}
    </div>
  );
}
