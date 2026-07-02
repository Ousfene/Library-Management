import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BookSearch from './pages/booksearch';
import Home from './pages/home';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<BookSearch />} />
      </Routes>
    </BrowserRouter>
  );
}
// Add this import at the top


// Add this route inside the <Routes> component


export default App;