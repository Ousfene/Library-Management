import { Link } from 'react-router-dom';
import './home.css'; // Create this new CSS file

export default function Home() {
  return (
    <div className="home-container">
      <header className="hero-section">
        <h1>Welcome to <span>Dezo</span></h1>
        <p className="subtitle">Your modern library management solution</p>
        
        <div className="auth-buttons">
          <Link to="/login" className="btn btn-primary">Login</Link>
          <Link to="/signup" className="btn btn-secondary">Sign Up</Link>
        </div>
      </header>

      <main className="features-section">
        <div className="feature-card">
          <h3>📚 Extensive Collection</h3>
          <p>Access thousands of books across all genres</p>
        </div>
        <div className="feature-card">
          <h3>⏱️ Quick Checkout</h3>
          <p>Borrow books with just a few clicks</p>
        </div>
        <div className="feature-card">
          <h3>🔍 Smart Search</h3>
          <p>Find exactly what you're looking for</p>
        </div>
      </main>

      <footer className="site-footer">
        <p>Dezo Library System © {new Date().getFullYear()}</p>
        <p className="footer-description">
          A modern platform connecting readers with knowledge since 2023. 
          Our mission is to make book management effortless for libraries 
          and patrons alike.
        </p>
      </footer>
    </div>
  );
}