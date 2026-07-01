import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PaymentSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [message, setMessage] = useState('Payment completed successfully.');

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-green-100 p-8">

        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <span className="text-5xl text-green-600">✓</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-green-700 mt-6">
          Payment Successful
        </h1>

        <p className="text-center text-gray-600 mt-3">
          {message}
        </p>

        <div className="mt-8 rounded-xl border bg-green-50 p-5">

          <p className="text-sm text-gray-700">
            ✔ Payment has been completed successfully.
          </p>

          <p className="text-sm text-gray-700 mt-2">
            ✔ Order status updated to <strong>Paid</strong>.
          </p>

          <p className="text-sm text-gray-700 mt-2">
            ✔ Bill has been generated successfully.
          </p>

        </div>

        <div className="mt-8 flex gap-3">

          <button
            onClick={() => navigate('/orders')}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
          >
            Back to Orders
          </button>

          <button
            onClick={() => navigate('/billing')}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold"
          >
            View Bills
          </button>

        </div>

      </div>
    </div>
  );
};

export default PaymentSuccess;