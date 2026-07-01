import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

import fetchAPI from '../services/api';
import StripePaymentCard from '../components/StripePaymentCard';

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);

const PaymentPage = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();

  const [clientSecret, setClientSecret] = useState("");
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPaymentIntent();
  }, [orderId]);

  const loadPaymentIntent = async () => {
    try {

      setLoading(true);

      const res = await fetchAPI(
        "/payment-stripe/create-payment-intent",
        {
          method: "POST",
          body: {
            orderId
          }
        }
      );

      setClientSecret(res.clientSecret);
      setAmount(res.amount);

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }
  };

  const handleSuccess = async (paymentIntent) => {

    try {

      await fetchAPI("/payment-stripe/confirm", {

        method: "POST",

        body: {

          orderId,

          paymentIntentId: paymentIntent.id

        }

      });

      navigate("/payment-success");

    } catch (err) {

      alert(err.message);

    }

  };

  const handleFailure = (message) => {

    alert(message);

    navigate("/payment-failed");

  };

  if (loading) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        <h2 className="text-xl font-semibold">

          Initializing Payment...

        </h2>

      </div>

    );

  }

  if (error) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        <div className="bg-white rounded-xl shadow-xl p-8">

          <h2 className="text-red-600 text-xl font-bold">

            Payment Error

          </h2>

          <p className="mt-3">{error}</p>

          <button
            onClick={() => navigate("/orders")}
            className="mt-5 bg-red-600 text-white px-5 py-2 rounded-lg"
          >
            Back
          </button>

        </div>

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-5">

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8">

        <h1 className="text-3xl font-bold mb-3">

          Stripe Payment

        </h1>

        <p className="text-gray-500 mb-6">

          Secure payment powered by Stripe

        </p>

        <div className="mb-5">

          <div className="text-sm text-gray-500">

            Total Amount

          </div>

          <div className="text-3xl font-bold text-green-600">

            ₹{amount}

          </div>

        </div>

        <Elements

          stripe={stripePromise}

          options={{

            clientSecret

          }}

        >

          <StripePaymentCard

            clientSecret={clientSecret}

            amountLabel={`₹${amount}`}

            onSuccess={handleSuccess}

            onFailure={handleFailure}

          />

        </Elements>

      </div>

    </div>

  );

};

export default PaymentPage;