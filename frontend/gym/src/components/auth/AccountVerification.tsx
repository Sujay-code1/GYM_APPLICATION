import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resendVerification, verifyAccount } from '../../services/authService';
import { useTheme } from '../../hooks/useTheme';

const AccountVerification = () => {
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || '');
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('Enter the codes sent to your email and mobile number.');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await verifyAccount({ email, emailOtp, phoneOtp });
      navigate(response.setupComplete ? '/dashboard' : '/setup', { replace: true });
    } catch (verifyError) {
      setError(verifyError.message || 'Unable to verify these codes.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await resendVerification({ email });
      setMessage(result.message);
    } catch (resendError) {
      setError(resendError.message || 'Unable to resend verification codes.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `mt-1 block w-full px-3 py-2 border rounded-md ${isDark ? 'bg-gray-800 border-gray-700 text-gray-100' : 'border-gray-300 text-gray-900'}`;

  return (
    <main className={`flex min-h-screen flex-col justify-center px-4 py-12 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <section className={`mx-auto w-full max-w-md p-8 shadow ${isDark ? 'bg-gray-900 border border-gray-800' : 'bg-white'}`}>
        <h1 className="text-2xl font-bold">Verify your account</h1>
        <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{message}</p>
        {error && <p role="alert" className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form className="mt-6 space-y-4" onSubmit={handleVerify}>
          <label className="block text-sm font-medium">
            Email address
            <input className={inputClass} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Email code
            <input className={inputClass} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={emailOtp} onChange={(event) => setEmailOtp(event.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Mobile code
            <input className={inputClass} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={phoneOtp} onChange={(event) => setPhoneOtp(event.target.value)} />
          </label>
          <button disabled={loading} className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Checking...' : 'Verify and continue'}
          </button>
        </form>
        <button type="button" onClick={handleResend} disabled={loading || !email} className={`mt-4 text-sm font-medium text-blue-600 hover:text-blue-500 disabled:opacity-50`}>
          Resend codes
        </button>
        <p className={`mt-5 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}><Link to="/login" className="text-blue-600 hover:underline">Back to sign in</Link></p>
      </section>
    </main>
  );
};

export default AccountVerification;