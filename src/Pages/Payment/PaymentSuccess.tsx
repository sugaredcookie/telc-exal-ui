import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PaymentSuccess: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Extract txnId heavily populated by backend 302 Redirect
    const queryParams = new URLSearchParams(location.search);
    const txnId = queryParams.get('txnId');

    const handleDownloadReceipt = () => {
        // Will ping the new [GET] /api/Invoices/{id}/pdf or /receipt endpoint we wrote in C#
        alert("Downloading highly structured PDF Receipt for Txn: " + txnId);
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-green-50 px-4">
            <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border-t-8 border-green-500">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
                
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Payment Successful!</h1>
                <p className="text-gray-500 font-medium mb-8">Your transaction has been securely processed by NDML.</p>

                <div className="bg-gray-50 p-4 rounded-lg text-left mb-8 border border-gray-100">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-1">Transaction Ref</p>
                    <p className="text-gray-800 font-mono text-sm break-all">{txnId || 'N/A'}</p>
                </div>

                <div className="flex flex-col space-y-3">
                    <button 
                        onClick={handleDownloadReceipt}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-md flex justify-center items-center"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        Download PDF Receipt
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

export default PaymentSuccess;
