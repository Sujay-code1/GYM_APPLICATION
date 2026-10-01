import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../../services/authService';
import { useTheme } from '../../hooks/useTheme';

const ForgotPassword = () => {
  const { isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequest = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await forgotPassword({ email });
      setMessage(result.message);
      setStep('reset');
    } catch (requestError) {
      setError(requestError.message || 'Unable to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 12 || !/\d/.test(password)) {
      setError('Use at least 12 characters and include at least one number.');
      return;
    }
    setLoading(true);
    try {
      const result = await resetPassword({ email, emailOtp, phoneOtp, password });
      setMessage(result.message);
      window.location.assign('/login');
    } catch (resetError) {
      setError(resetError.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `mt-1 block w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${isDark ? 'border-gray-700 bg-gray-800 text-gray-100' : 'border-gray-300 bg-white text-gray-900'}`;

  return (
    <main className={`flex min-h-screen flex-col justify-center px-4 py-12 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <section className={`mx-auto w-full max-w-md p-8 shadow ${isDark ? 'border border-gray-800 bg-gray-900' : 'bg-white'}`}>
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {step === 'request' ? 'We will send separate verification codes to your email and mobile.' : message}
        </p>
        {error && <p role="alert" className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {step === 'request' ? (
          <form className="mt-6 space-y-5" onSubmit={handleRequest}>
            <label className="block text-sm font-medium">
              Email address
              <input className={inputClass} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <button disabled={loading} className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Sending...' : 'Send reset codes'}
            </button>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleReset}>
            <label className="block text-sm font-medium">
              Email code
              <input className={inputClass} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={emailOtp} onChange={(event) => setEmailOtp(event.target.value)} />
            </label>
            <label className="block text-sm font-medium">
              Mobile code
              <input className={inputClass} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={phoneOtp} onChange={(event) => setPhoneOtp(event.target.value)} />
            </label>
            <label className="block text-sm font-medium">
              New password
              <input className={inputClass} type="password" autoComplete="new-password" minLength={12} required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <label className="block text-sm font-medium">
              Confirm new password
              <input className={inputClass} type="password" autoComplete="new-password" minLength={12} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </label>
            <button disabled={loading} className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Updating...' : 'Set new password'}
            </button>
            <button type="button" disabled={loading} onClick={() => { setStep('request'); setError(''); }} className="w-full text-sm font-medium text-blue-600 hover:underline">
              Request new codes
            </button>
          </form>
        )}
        <p className={`mt-5 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}><Link to="/login" className="text-blue-600 hover:underline">Back to sign in</Link></p>
      </section>
    </main>
  );
};

export default ForgotPassword;