import { useMemo } from 'react';

const PaymentCheckout = () => {
  const title = useMemo(() => 'Stripe Checkout', []);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border p-8">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-gray-600 mt-2">This page is a placeholder. Stripe payment is initiated from Orders.jsx billing modal.</p>
      </div>
    </div>
  );
};

export default PaymentCheckout;

