// src/index.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css'; // Optional: Include your CSS file

const root = createRoot(document.getElementById('root'));
root.render(<App />);