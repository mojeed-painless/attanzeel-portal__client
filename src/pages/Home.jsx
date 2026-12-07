import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowRightLong, FaEye, FaEyeSlash } from 'react-icons/fa6';
import '../assets/styles/login.css';
import loginLogo from '../assets/images/atlogo.png';
import { login, register, verifyEmail, resendVerificationCode } from '../api/auth';
import { getAllClasses } from '../api/classes';
import VerificationModal from '../components/VerificationModal';

function StaffRegistrationForm({
  form,
  classes,
  classesLoading,
  classLoadError,
  selectedClasses,
  loading,
  showPassword,
  onInputChange,
  onClassChange,
  onRemoveClass,
  onPasswordToggle,
  onSubmit,
}) {
  return (
    <form className="login-form" onSubmit={onSubmit}>
      <div className="login-form-group">
        <div>
          <label htmlFor="registration-first-name">First Name:</label>
          <input id="registration-first-name" value={form.firstName} onChange={(e) => onInputChange('firstName', e.target.value)} required disabled={loading} />
        </div>
        <div>
          <label htmlFor="registration-last-name">Last Name:</label>
          <input id="registration-last-name" value={form.lastName} onChange={(e) => onInputChange('lastName', e.target.value)} required disabled={loading} />
        </div>
        <div>
          <label htmlFor="registration-title">Title:</label>
          <select id="registration-title" value={form.title} onChange={(e) => onInputChange('title', e.target.value)} required disabled={loading}>
            <option value="">Select title</option>
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
            <option value="Miss">Miss</option>
          </select>
        </div>
        <div>
          <label htmlFor="registration-username">Username:</label>
          <input id="registration-username" value={form.username} onChange={(e) => onInputChange('username', e.target.value)} pattern="[A-Za-z0-9_]+" required disabled={loading} />
        </div>
        <div>
          <label htmlFor="registration-email">Email:</label>
          <input id="registration-email" type="email" value={form.email} onChange={(e) => onInputChange('email', e.target.value)} required disabled={loading} />
        </div>
        <div>
          <label htmlFor="registration-password">Password:</label>
          <div className="password-input-wrapper">
            <input id="registration-password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => onInputChange('password', e.target.value)} required disabled={loading} />
            <button type="button" className="password-toggle-btn" onClick={onPasswordToggle} disabled={loading} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="registration-classes">Classes:</label>
          <select id="registration-classes" value="" onChange={(e) => onClassChange(e.target.value)} disabled={loading || classesLoading}>
            <option value="">{classesLoading ? 'Loading classes...' : 'Select a class'}</option>
            {classes.filter((className) => !selectedClasses.includes(className)).map((className) => (
              <option key={className} value={className}>{className}</option>
            ))}
          </select>
          {classLoadError && <p className="registration-class-error">{classLoadError}</p>}
          {selectedClasses.length > 0 && (
            <div className="selected-classes-list">
              {selectedClasses.map((className) => (
                <button key={className} type="button" className="selected-class-chip" onClick={() => onRemoveClass(className)} disabled={loading} aria-label={`Remove ${className}`}>
                  {className} <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <button type="submit" className="auth-submit-btn" disabled={loading || classesLoading || classes.length === 0}>
        {loading ? 'Registering...' : 'Register'}
      </button>
    </form>
  );
}

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [isRegistrationMode, setIsRegistrationMode] = useState(false);
  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classLoadError, setClassLoadError] = useState('');
  const [registrationForm, setRegistrationForm] = useState({
    firstName: '',
    lastName: '',
    title: '',
    username: '',
    email: '',
    password: '',
  });
  const [registrationClasses, setRegistrationClasses] = useState([]);
  const [showRegistrationPassword, setShowRegistrationPassword] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!isRegistrationMode) return undefined;

    let isActive = true;
    getAllClasses()
      .then((classData) => {
        if (!isActive) return;
        setClasses([...new Set(classData.map((item) => item.class).filter(Boolean))]);
      })
      .catch((classError) => {
        if (!isActive) return;
        console.error('Failed to fetch classes:', classError);
        setClassLoadError('Unable to load available classes. Please try again.');
      })
      .finally(() => {
        if (isActive) setClassesLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [isRegistrationMode]);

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

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!registrationClasses.length) {
      setError('Please select at least one class.');
      return;
    }

    setLoading(true);
    try {
      const response = await register({
        ...registrationForm,
        firstName: registrationForm.firstName.trim(),
        lastName: registrationForm.lastName.trim(),
        username: registrationForm.username.trim().toLowerCase(),
        email: registrationForm.email.trim(),
        class: registrationClasses.join(', '),
        role: 'staff',
      });

      setSuccessMessage(response.message || 'Registration submitted. Please verify your email and await admin approval.');
      setIsRegistrationMode(false);
      setVerificationEmail(registrationForm.email.trim());
      setShowVerificationModal(Boolean(response.requiresVerification && !response.emailError));
      setRegistrationForm({ firstName: '', lastName: '', title: '', username: '', email: '', password: '' });
      setRegistrationClasses([]);
      setShowRegistrationPassword(false);
    } catch (registrationError) {
      setError(registrationError?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrationInputChange = (field, value) => {
    setRegistrationForm((currentForm) => ({ ...currentForm, [field]: value }));
  };

  const handleRegistrationClassChange = (className) => {
    if (!className || registrationClasses.includes(className)) return;
    setRegistrationClasses((currentClasses) => [...currentClasses, className]);
  };

  const handleRemoveRegistrationClass = (className) => {
    setRegistrationClasses((currentClasses) => currentClasses.filter((item) => item !== className));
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
        <h3 className='login-title'>{isRegistrationMode ? 'Staff Registration' : 'Login to your account'}</h3>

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

        {isRegistrationMode ? (
          <StaffRegistrationForm
            form={registrationForm}
            classes={classes}
            classesLoading={classesLoading}
            classLoadError={classLoadError}
            selectedClasses={registrationClasses}
            loading={loading}
            showPassword={showRegistrationPassword}
            onInputChange={handleRegistrationInputChange}
            onClassChange={handleRegistrationClassChange}
            onRemoveClass={handleRemoveRegistrationClass}
            onPasswordToggle={() => setShowRegistrationPassword((visible) => !visible)}
            onSubmit={handleRegistrationSubmit}
          />
        ) : (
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
        )}

        <div className="registration-prompt">
          {isRegistrationMode ? (
            <button type="button" className="register-link" onClick={() => setIsRegistrationMode(false)}>
              Back to login
            </button>
          ) : (
            <>
              <span>Staff member?</span>
              <button
                type="button"
                className="register-link"
                onClick={() => {
                  setError('');
                  setSuccessMessage('');
                  setClassLoadError('');
                  setClassesLoading(true);
                  setIsRegistrationMode(true);
                }}
              >
                Staff Registration
              </button>
            </>
          )}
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