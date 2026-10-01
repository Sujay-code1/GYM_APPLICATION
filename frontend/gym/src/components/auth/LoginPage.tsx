import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login, resendVerification } from '../../services/authService';
import { useTheme } from '../../hooks/useTheme';

const LoginPage = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [notice, setNotice] = useState(location.state?.message || '');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setNeedsVerification(false);

    try {
      const response = await login(formData);
      
      if (response.accessToken) {
        localStorage.setItem('accessToken', response.accessToken);
        navigate(response.setupComplete ? '/dashboard' : '/setup', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      if (err.code === 'CONTACT_VERIFICATION_REQUIRED') setNeedsVerification(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await resendVerification({ email: formData.email });
      setNotice(result.message);
      navigate('/verify-account', { state: { email: formData.email } });
    } catch (err) {
      setError(err.message || 'Unable to resend verification codes.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`flex flex-col justify-center min-h-screen py-12 ${isDark ? 'bg-gray-950' : 'bg-gray-50'} sm:px-6 lg:px-8`}>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="flex items-center justify-center w-12 h-12 text-xl font-bold text-white rounded-lg bg-gradient-to-br from-blue-600 to-teal-400">
            GF
          </div>
        </div>
        <h2 className={`mt-6 text-3xl font-extrabold text-center ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
          Sign in to your account
        </h2>
        <p className={`mt-2 text-sm text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Or{' '}
          <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className={`px-4 py-8 ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'} shadow sm:rounded-lg sm:px-10`}>
          <form className="space-y-6" onSubmit={handleSubmit}>

            {notice && <div className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</div>}

            {error && (
              <div className={`p-4 text-sm border rounded-md ${isDark ? 'text-red-400 border-red-900 bg-red-950' : 'text-red-600 border-red-200 bg-red-50'}`}>
                {error}
              </div>
            )}

            {needsVerification && (
              <div className={`p-4 text-sm rounded ${isDark ? 'bg-blue-950 text-blue-200' : 'bg-blue-50 text-blue-800'}`}>
                Verify both contact methods before signing in.{' '}
                <button type="button" onClick={handleResendVerification} disabled={isLoading || !formData.email} className="font-semibold underline disabled:opacity-50">
                  Send new codes
                </button>
              </div>
            )}

            <div>
              <label htmlFor="email" className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500' : 'border-gray-300 text-gray-900 placeholder-gray-400'} border`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500' : 'border-gray-300 text-gray-900 placeholder-gray-400'} border`}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className={`ml-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>
                  Remember me
                </span>
              </label>

              <div className="text-sm">
                <Link to="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
