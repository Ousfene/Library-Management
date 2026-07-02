// src/components/LandingPage.jsx
import React from 'react';
import { useHistory } from 'react-router-dom';

const LandingPage = () => {
    const history = useHistory();

    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to the Library</h1>
            <button onClick={() => history.push('/login')}>Login</button>
            <button onClick={() => history.push('/signup')}>Sign Up</button>
        </div>
    );
};

export default LandingPage;