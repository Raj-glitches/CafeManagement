import { useLocation, useNavigate } from 'react-router-dom';

const PaymentFailed = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const message =
    location.state?.message ||
    'Your payment could not be completed. Please try again.';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-white p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-red-100 p-8">

        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
            <span className="text-5xl text-red-600">✕</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-red-700 mt-6">
          Payment Failed
        </h1>

        <p className="text-center text-gray-600 mt-3">
          {message}
        </p>

        <div className="mt-8 rounded-xl border bg-red-50 p-5">

          <p className="text-sm text-gray-700">
            • Your payment was not completed.
          </p>

          <p className="text-sm text-gray-700 mt-2">
            • No amount has been charged successfully.
          </p>

          <p className="text-sm text-gray-700 mt-2">
            • You can retry the payment.
          </p>

        </div>

        <div className="mt-8 flex gap-3">

          <button
            onClick={() => navigate('/orders')}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold"
          >
            Retry Payment
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-xl font-semibold"
          >
            Dashboard
          </button>

        </div>

      </div>
    </div>
  );
};

export default PaymentFailed;