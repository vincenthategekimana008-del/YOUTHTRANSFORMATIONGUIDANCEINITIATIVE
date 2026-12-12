import { Link } from 'react-router-dom';

export default function Register() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Create an Account</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Registration is by invitation only for the YTGP pilot. Please contact us to request access.
      </p>
      <div className="flex gap-3 justify-center">
        <Link to="/contact" className="bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600">Contact YTGP</Link>
        <Link to="/login" className="border-2 border-sky-500 text-sky-600 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50">Back to Login</Link>
      </div>
    </div>
  );
}