import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    birthday: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // ✅ Fixed validation function (no early returns)
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email.includes('@')) newErrors.email = 'Invalid email';
    if (!formData.phone.match(/^\d{8}$/)) {
      newErrors.phone = 'Phone must be 8 digits (numbers only)';
    }
    if (formData.password.length < 8) newErrors.password = 'Password too short';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.birthday) {
      newErrors.birthday = 'Birthday is required';
    } else {
      const today = new Date().toISOString().split('T')[0]; // Format: "YYYY-MM-DD"
      if (formData.birthday > today) {
        newErrors.birthday = 'Birthday cannot be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 // Updated handleSubmit function
 const handleSubmit = async (e) => {
  e.preventDefault();
  setErrors({});
  if (validateForm()) {
    try {
      const response = await fetch('http://localhost/library/api/auth/register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const textResponse = await response.text();

      let data = {};
      try {
        data = textResponse ? JSON.parse(textResponse) : {};
      } catch (jsonError) {
        console.warn('Non-JSON response:', textResponse);
      }

      if (!response.ok) {
        setErrors({
          ...(data.errors || {}),
          server: data.error || 'Registration failed. Please check your inputs.'
        });
        return;
      }

      // ✅ Success case: Show a success message instead of error
      setErrors({ server: 'User registered successfully!' });
      // Optionally, you can delay and navigate after showing the message
      setTimeout(() => navigate('/login'), 2000);

    } catch (error) {
      console.error('Fetch Error:', error);
      setErrors({
        server: 'Something went wrong. Please try again later.'
      });
    }
  }
};


  return (
    <div className="auth-form">
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit}>
        {/* Name Field */}
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        {errors.name && <p className="error">{errors.name}</p>}

        {/* Email Field */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        {errors.email && <p className="error">{errors.email}</p>}

        {/* Phone Field */}
        <input
          type="tel"
          name="phone"
          placeholder="Phone (numbers only)"
          value={formData.phone}
          onChange={(e) => {
            const numericValue = e.target.value.replace(/\D/g, '').slice(0, 10);
            setFormData({ ...formData, phone: numericValue });
          }}
          required
        />
        {errors.phone && <p className="error">{errors.phone}</p>}

        {/* Birthday Field */}
        <label>
  Birthday:
  <input
    type="date"
    name="birthday"
    value={formData.birthday}
    onChange={handleChange}
    max={new Date().toISOString().split('T')[0]} // Blocks future dates
    required
  />
</label>
{errors.birthday && <p className="error">{errors.birthday}</p>}
        {/* Password Fields */}
        <input
          type="password"
          name="password"
          placeholder="Password (min 8 characters)"
          value={formData.password}
          onChange={handleChange}
          required
        />
        {errors.password && <p className="error">{errors.password}</p>}

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />
        {errors.confirmPassword && <p className="error">{errors.confirmPassword}</p>}

        <button type="submit">Sign Up</button>
        {errors.server && (
  <p className={`server-message ${errors.server.includes('successfully') ? 'success' : 'error'}`}>
    {errors.server}
  </p>
)}

      </form>

      <p className="login-redirect">
        Already have an account? <Link to="/login">Login here</Link>.
      </p>
    </div>
    
  );
  
  
}
