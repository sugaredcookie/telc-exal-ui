import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PaymentFailure: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    const queryParams = new URLSearchParams(location.search);
    const txnId = queryParams.get('txnId');

    return (
        <div className="flex justify-center items-center min-h-screen bg-red-50 px-4">
            <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border-t-8 border-red-500">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </div>
                
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Payment Failed</h1>
                <p className="text-gray-500 font-medium mb-8">We could not process your transaction securely via NDML. Your bank may have declined the charge or the session timed out.</p>

                <div className="bg-gray-50 p-4 rounded-lg text-left mb-8 border border-gray-100">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-1">Transaction Ref</p>
                    <p className="text-gray-800 font-mono text-sm break-all">{txnId || 'N/A'}</p>
                </div>

                <div className="flex flex-col space-y-3">
                    <button 
                        onClick={() => navigate(-1)}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-md flex justify-center items-center"
                    >
                        Try Again
                    </button>
                    
                    <button 
                        onClick={() => navigate('/homepage')}
                        className="w-full bg-white hover:bg-gray-50 text-gray-700 font-bold py-3 px-6 rounded-lg transition-colors border border-gray-200"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PaymentFailure;
