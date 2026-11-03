import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowRightLong, FaEye, FaEyeSlash } from 'react-icons/fa6';
import '../assets/styles/login.css';
import loginLogo from '../assets/images/atlogo.png';
import { login, verifyEmail, resendVerificationCode } from '../api/auth';
import VerificationModal from '../components/VerificationModal';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const response = await login(username, password);
      const { role } = response;

      if (role === 'admin') {
        navigate('/admin-dashboard');
      } else if (role === 'staff') {
        navigate('/staff-dashboard');
      } else if (role === 'student') {
        navigate('/dashboard');
      }
    } catch (err) {
      if (err.requiresVerification && err.email) {
        setVerificationEmail(err.email);
        setShowVerificationModal(true);
        setError('Please verify your email to complete login.');
      } else {
        setError(err.message || err || 'Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (email, code) => {
    const response = await verifyEmail(email, code);
    setSuccessMessage(response.message);

    setTimeout(() => {
      setShowVerificationModal(false);
      setVerificationEmail('');
      setError('');
    }, 2000);
  };

  const handleResendCode = async (email) => {
    const response = await resendVerificationCode(email);
    return response;
  };

  const handleCloseVerificationModal = () => {
    if (loading) return;

    setShowVerificationModal(false);
    setVerificationEmail('');
  };

  return (
    <div className="login-container">
      {showVerificationModal && (
        <VerificationModal
          email={verificationEmail}
          onVerify={handleVerifyEmail}
          onResend={handleResendCode}
          onClose={handleCloseVerificationModal}
          isLoading={loading}
        />
      )}

      <div className="login-card" id="login-form">
        <h3 className='login-title'>{'Login to your account'}</h3>

        {error && (
          <div className="error-message" style={{
            padding: '10px',
            marginBottom: '15px',
            backgroundColor: '#fee',
            color: '#c33',
            borderRadius: '4px',
            fontSize: '14px',
          }}>
            {error}
          </div>
        )}
        {successMessage && (
          <div className="success-message" style={{
            padding: '10px',
            marginBottom: '15px',
            backgroundColor: '#e6ffed',
            color: '#1f7a3f',
            borderRadius: '4px',
            fontSize: '14px',
          }}>
            {successMessage}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-form-group">
            <div>
              <label htmlFor="username">Username:</label>
              <input
                type="text"
                id="username"
                placeholder="Enter your Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password">Password:</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="registration-prompt">
          <p>Don't have an account? <span onClick={() => {
            setError('');
            setSuccessMessage('');
          }} className="register-link">Contact admin</span> to register.</p>
        </div>
      </div>

      <div className="right-info">
        <div className="cover"></div>

        <div className="info-logo">
          <img src={loginLogo} alt="academy logo" />
        </div>

        <div className="info-text">
          <h2>Welcome to At-Tanzeel Students Personalized Portal</h2>
          <p>
            Enter student's Username and Password
            <span className='showMore'> below</span> to access the portal. Username is the admission number <small>[e.g ASI00209]</small>
            <a href="#login-form" className='login-form showMore'>
              <span>Login here</span>
              <FaArrowRightLong />
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;