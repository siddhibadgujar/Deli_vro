import { useState, useEffect } from "react";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import axios from "axios";
import { X } from "lucide-react";

export default function CheckoutForm({ amount, onSuccess, onClose }) {
    const stripe = useStripe();
    const elements = useElements();

    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setIsLoading(true);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                // Return URL normally needed for generic redirect flows,
                // but we will do manual confirmation here for SPA experience.
            },
            redirect: "if_required",
        });

        if (error) {
            if (error.type === "card_error" || error.type === "validation_error") {
                setMessage(error.message);
            } else {
                setMessage("An unexpected error occurred.");
            }
        } else if (paymentIntent && paymentIntent.status === "succeeded") {
            // Payment success
            onSuccess(paymentIntent.id);
        }

        setIsLoading(false);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                    disabled={isLoading}
                >
                    <X size={24} />
                </button>

                <h2 className="text-2xl font-bold mb-2">Secure Checkout</h2>
                <p className="text-slate-600 mb-6">Complete your order securely.</p>

                <div className="bg-gradient-to-r from-[#0F4C5C] to-[#3ECF8E] rounded-xl p-6 text-white mb-6">
                    <p className="text-sm opacity-80 mb-2">Amount to Pay</p>
                    <p className="text-3xl font-bold">₹{amount}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <PaymentElement id="payment-element" />
                    <button
                        disabled={isLoading || !stripe || !elements}
                        className="w-full mt-6 py-3 bg-[#0F4C5C] text-white rounded-xl font-semibold hover:bg-[#0c3f4b] transition disabled:opacity-50"
                    >
                        {isLoading ? "Processing..." : `Pay ₹${amount}`}
                    </button>
                    {message && <div className="text-red-500 text-sm mt-4 text-center">{message}</div>}
                </form>
            </div>
        </div>
    );
}
