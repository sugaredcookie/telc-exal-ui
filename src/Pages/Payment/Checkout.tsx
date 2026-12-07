import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useSearchParams } from 'react-router-dom';
import axios from 'axios';

interface CheckoutData {
    baseUrl: string;
    msgPayload: string;
    merchantId?: string;
    serviceId?: string;
    transactionId?: string;
    amount?: string;
    returnUrl?: string;
    checksum?: string;
    params?: Record<string, string>;
}

const Checkout: React.FC = () => {
    const { registrationId } = useParams<{ registrationId: string }>();
    const location = useLocation();
    
    // Retrieve the deeply passed accurate amount from Payment Links Tab
    const amount = location.state?.amount || 0;
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
    const formRef = useRef<HTMLFormElement>(null);

    const handleInitiatePayment = async () => {
        setLoading(true);
        setError('');
        try {
            // Passing the real dynamic amount over to the backend C# controller
            const response = await axios.post('/api/NdmlPayment/initiate', {
                registrationId: registrationId,
                amount: amount
            });
            setCheckoutData(response.data);
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to securely initiate payment wrapper.');
            setLoading(false);
        }
    };

    useEffect(() => {
        if (checkoutData && formRef.current) {
            formRef.current.submit();
        }
    }, [checkoutData]);

    return (
        <div className="flex justify-center items-center px-4 min-h-screen bg-gray-50">
            <div className="bg-white p-8 rounded shadow-lg max-w-lg w-full border border-gray-100">
                <div className="text-center mb-6">
                    <img src="/logo.png" alt="TELC" className="h-12 mx-auto mb-4" onError={(e) => e.currentTarget.style.display = 'none'} />
                    <h2 className="text-3xl font-bold text-red-800">Exam Checkout</h2>
                    <p className="text-gray-500 mt-2 text-sm text-center font-medium shadow-inner bg-gray-100 p-2 rounded max-w-xs mx-auto">Reg: {registrationId}</p>
                </div>

                <div className="mb-8 p-5 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
                    <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Invoice Summary</h3>
                    
                    <div className="flex justify-between items-center font-bold text-xl text-blue-900 pt-2">
                        <span>Total Payable:</span> <span>₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                </div>

                {error && (
                    <div className="text-red-700 bg-red-100 p-4 rounded-md mb-6 text-sm font-semibold border-l-4 border-red-500">
                        {error}
                    </div>
                )}

                <button 
                    onClick={handleInitiatePayment} 
                    disabled={loading || amount === 0}
                    className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-4 rounded-lg shadow-md transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-75 disabled:scale-100 flex justify-center items-center"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Securely Initializing...
                        </>
                    ) : 'Pay Securely via NDML'}
                </button>

                <p className="mt-6 text-xs text-gray-400 text-center font-medium">Secured by NDML SurePay &copy; 2026</p>

                {checkoutData && (
                    <form ref={formRef} action={checkoutData.baseUrl} method="POST" className="hidden">
                        {checkoutData.params ? (
                            Object.entries(checkoutData.params).map(([key, value]) => (
                                <input key={key} type="hidden" name={key} value={value} />
                            ))
                        ) : (
                            <input type="hidden" name="msg" value={checkoutData.msgPayload} />
                        )}
                    </form>
                )}
            </div>
        </div>
    );
};

export default Checkout;
