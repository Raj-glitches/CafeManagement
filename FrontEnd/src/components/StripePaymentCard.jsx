import { useState } from 'react';
import {
  useStripe,
  useElements,
  CardElement,
} from '@stripe/react-stripe-js';

const cardStyle = {
  style: {
    base: {
      fontSize: '16px',
      color: '#32325d',
      fontFamily: 'Arial, sans-serif',
      '::placeholder': {
        color: '#aab7c4',
      },
    },
    invalid: {
      color: '#e53935',
    },
  },
};

const StripePaymentCard = ({
  clientSecret,
  amountLabel,
  onSuccess,
  onFailure,
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    try {
      const card = elements.getElement(CardElement);

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card,
        },
      });

      if (result.error) {
        onFailure?.(result.error.message);
        return;
      }

      if (
        result.paymentIntent &&
        result.paymentIntent.status === 'succeeded'
      ) {
        onSuccess?.(result.paymentIntent);
      } else {
        onFailure?.('Payment was not completed.');
      }
    } catch (err) {
      onFailure?.(err.message || 'Payment failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="bg-gray-50 border rounded-xl p-4">
        <p className="text-gray-600 text-sm mb-2">
          Total Amount
        </p>

        <h2 className="text-2xl font-bold text-green-600">
          {amountLabel}
        </h2>
      </div>

      <div className="border rounded-xl p-4 bg-white shadow-sm">
        <CardElement options={cardStyle} />
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
      >
        {processing ? 'Processing Payment...' : 'Pay Securely'}
      </button>
    </form>
  );
};

export default StripePaymentCard;