import { Link } from 'react-router-dom';

export default function ResetPassword() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Reset Password</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">Password reset is coming soon.</p>
      <Link to="/login" className="text-sky-600 font-semibold hover:text-sky-700">← Back to Login</Link>
    </div>
  );
}