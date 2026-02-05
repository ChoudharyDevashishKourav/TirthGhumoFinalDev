'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Download, Check, AlertCircle, IndianRupee, X, ArrowLeft } from 'lucide-react';

const DarshanRegistration = () => {
    const [qrUrl, setQrUrl] = useState(null);
    const [qrLoading, setQrLoading] = useState(false);

    const [step, setStep] = useState('form');
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [currentDevotee, setCurrentDevotee] = useState({
        name: '',
        age: '',
        gender: '',
        category: '',
        darshan: ''
    });
    const [savedDevotees, setSavedDevotees] = useState([]);
    const [mobile, setMobile] = useState('');
    const [paymentMode, setPaymentMode] = useState('');
    const [editingDevotee, setEditingDevotee] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const topRef = useRef(null);

    const darshanOptions = {
        'Jyotirlingas': [
            'SHRI NAGESHWAR JYOTIRLINGA',
            'SHRI BHIMASHANKAR',
            'OMKARESHWAR',
            'SHRI TRIMBAKESHWAR MANDIR',
            'SHRI BHOJESHWAR MANDIR'
        ],
        'Shakti Peethas/Devi Temples': [
            'SHRI GADKALIKA MATA',
            'MAA SHARDA DEVI',
            'MAA HARSIDDHI DEVI SHAKTIPEETH',
            'MAA BAGLAMUKHI',
            'MAHALAXMI KOLHAPUR',
            'AMBAJI TEMPLE',
            'BHADRAKALI SHAKTIPEETH',
            'CHAMUNDA DEVI',
            'ANNAPOORNA MATA MANDIR'
        ],
        'Char Dham & Pilgrimage Circuits': [
            'CHAR DHAM PART-1 (YAMUNOTRI)',
            'PART-2 (GANGOTRI)',
            'PART-3 (KEDARNATH)',
            'PART-4 (BADRINATH)'
        ]
    };

    const handleAddDevotee = () => {
        setError('');

        if (!currentDevotee.name || !currentDevotee.age || !currentDevotee.gender ||
            !currentDevotee.category || !currentDevotee.darshan) {
            setError('Please fill all devotee details');
            return;
        }

        if (editingDevotee !== null) {
            setSavedDevotees(savedDevotees.map(d =>
                d.id === editingDevotee ? { ...currentDevotee, id: editingDevotee } : d
            ));
            setEditingDevotee(null);
        } else {
            setSavedDevotees([...savedDevotees, { ...currentDevotee, id: Date.now() }]);
        }

        setCurrentDevotee({
            name: '',
            age: '',
            gender: '',
            category: '',
            darshan: ''
        });
    };

    const editDevotee = (devotee) => {
        setCurrentDevotee({
            name: devotee.name,
            age: devotee.age,
            gender: devotee.gender,
            category: devotee.category,
            darshan: devotee.darshan
        });
        setEditingDevotee(devotee.id);

        // Scroll to top
        topRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const removeDevotee = (id) => {
        setSavedDevotees(savedDevotees.filter(d => d.id !== id));
    };

    const handleProceedToPayment = () => {
        setError('');

        if (!mobile || mobile.length !== 10) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }

        if (savedDevotees.length === 0) {
            setError('Please add at least one devotee');
            return;
        }

        setStep('payment');
    };

    const handleFinalSubmit = async () => {
        if (!isFreeDarshan && !paymentMode) {
            setError('Please select a payment mode');
            return;
        }
        setIsSubmitting(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append(
            'paymentMode',
            isFreeDarshan ? 'FREE' : paymentMode
        );

        savedDevotees.forEach((devotee, index) => {
            formData.append(`name`, devotee.name);
            formData.append(`age`, devotee.age);
            formData.append(`gender`, devotee.gender);
            formData.append(`category`, devotee.category);
            formData.append(`darshan`, devotee.darshan);
        });
        for (let [key, value] of formData.entries()) {
    console.log(key, value);
}

        const response = await fetch(
            process.env.NEXT_PUBLIC_BACKEND_URL + '/instant-vr-darshan',
            {
                method: 'POST',
                body: formData
                // NO Content-Type header
            }
        );
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            throw new Error(errorData?.message || 'Registration failed');
        }

        setShowSuccessPopup(true);
        setTimeout(() => {
            setShowSuccessPopup(false);
            setStep('success');
        }, 2000);
            // await fetch(
            //     process.env.NEXT_PUBLIC_BACKEND_URL + '/vr-darshan/register',
            //     {
            //         method: 'POST',
            //         headers: { 'Content-Type': 'application/json' },
            //         body: JSON.stringify({
            //             mobile,
            //             devotees: savedDevotees,
            //             payment_mode: isFreeDarshan ? 'FREE' : paymentMode,
            //             qr_used: paymentMode === 'upi',
            //         })
            //     }
            // );

            // setShowSuccessPopup(true);
            // setTimeout(() => {
            //     setShowSuccessPopup(false);
            //     setStep('success');
            // }, 2000);

        } catch (err) {
            setError('Registration failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };


    const downloadQR = async () => {
        if (!qrUrl) {
            setError('QR not available to download');
            return;
        }

        try {
            const response = await fetch(qrUrl);
            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'darshan-payment-qr.png';

            document.body.appendChild(a);
            a.click();

            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError('Failed to download QR code');
        }
    };

    const resetForm = () => {
        setStep('form');
        setCurrentDevotee({
            name: '',
            age: '',
            gender: '',
            category: '',
            darshan: ''
        });
        setSavedDevotees([]);
        setMobile('');
        setPaymentMode('');
        setEditingDevotee(null);
        setError('');
    };

    const PRICE_PER_DARSHAN = 39;

    const totalAmount = savedDevotees.reduce((sum, devotee) => {
        const age = Number(devotee.age);
        if (age >= 60) return sum; // free for senior citizens
        return sum + PRICE_PER_DARSHAN;
    }, 0);

    const isFreeDarshan = totalAmount === 0;
    const peopleBelow60 = savedDevotees.filter(
        d => Number(d.age) < 60
    ).length;

    const PriceBackend =
        process.env.NEXT_PUBLIC_BACKEND_URL + '/vr-darshan/price';

    const sendPeopleBelow60 = async (count) => {
        const res = await fetch(
            `${PriceBackend}?number_of_persons=${count}`,
            { method: 'GET' }
        );

        if (!res.ok) throw new Error('Price API failed');
        return await res.json();
    };

    const lastQRCountRef = useRef(null);

    useEffect(() => {
        if (paymentMode !== 'upi') return;
        if (peopleBelow60 === 0) return;

        if (lastQRCountRef.current === peopleBelow60 && qrUrl) {
            return;
        }

        const fetchQR = async () => {
            try {
                setQrLoading(true);
                setQrUrl(null);

                const priceResponse = await sendPeopleBelow60(peopleBelow60);
                setQrUrl(priceResponse.payment_qr_url);
                lastQRCountRef.current = peopleBelow60;
            } catch (err) {
                setError('Failed to generate QR code');
            } finally {
                setQrLoading(false);
            }
        };

        fetchQR();
    }, [paymentMode, peopleBelow60]);

    useEffect(() => {
        setQrUrl(null);
        lastQRCountRef.current = null;
    }, [peopleBelow60]);



    // Registration Form
    if (step === 'form') {
        return (
            <div ref={topRef} className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 p-4 sm:p-6">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-xl shadow-xl border-b-4 border-orange-600 p-4 sm:p-6 mb-6 flex flex-col items-center justify-center">
                        <div className="w-fit flex justify-end flex-col text-center">
                            {/* <div className="text-4xl sm:text-5xl mb-3">🕉️</div> */}
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                                Instant Darshan Registration
                            </h1>
                            <p className="text-sm text-gray-500">
                                Quick registration for immediate darshan access
                            </p>
                        </div>

                        <div className="min-h-screen flex justify-center px-2 sm:px-6">
                            <div className="w-full max-w-xl flex flex-col gap-2 justify-center">

                                {/* Form Card */}
                                <div className="bg-white rounded-xl shadow-xl p-4 sm:p-8 space-y-4">

                                    {/* Full Name */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            value={currentDevotee.name}
                                            onChange={(e) =>
                                                setCurrentDevotee({ ...currentDevotee, name: e.target.value })
                                            }
                                            placeholder="e.g. Rahul Sharma"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    {/* Age */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Age
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="120"
                                            value={currentDevotee.age}
                                            onChange={(e) =>
                                                setCurrentDevotee({ ...currentDevotee, age: e.target.value })
                                            }
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    {/* Gender */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Gender
                                        </label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Male', 'Female', 'Other'].map((g) => (
                                                <button
                                                    key={g}
                                                    onClick={() =>
                                                        setCurrentDevotee({ ...currentDevotee, gender: g })
                                                    }
                                                    className={`py-2 rounded-lg border-2 transition-all ${currentDevotee.gender === g
                                                        ? 'bg-orange-600 text-white border-orange-600'
                                                        : 'bg-white text-gray-700 border-gray-300 hover:border-orange-300'
                                                        }`}
                                                >
                                                    {g}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Category */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Darshan Category
                                        </label>
                                        <select
                                            value={currentDevotee.category}
                                            onChange={(e) =>
                                                setCurrentDevotee({
                                                    ...currentDevotee,
                                                    category: e.target.value,
                                                    darshan: ''
                                                })
                                            }
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        >
                                            <option value="">Select Category</option>
                                            {Object.keys(darshanOptions).map((cat) => (
                                                <option key={cat} value={cat}>
                                                    {cat}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Darshan */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Select Darshan
                                        </label>
                                        <select
                                            value={currentDevotee.darshan}
                                            onChange={(e) =>
                                                setCurrentDevotee({ ...currentDevotee, darshan: e.target.value })
                                            }
                                            disabled={!currentDevotee.category}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100"
                                        >
                                            <option value="">Select Darshan</option>
                                            {currentDevotee.category &&
                                                darshanOptions[currentDevotee.category].map((d) => (
                                                    <option key={d} value={d}>
                                                        {d}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    {/* Mobile */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Mobile Number
                                        </label>

                                        <div className="flex items-center gap-2 w-full">
                                            {/* Country Code */}
                                            <div className="flex items-center px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 shrink-0">
                                                <span className="text-gray-600">+91</span>
                                            </div>

                                            {/* Mobile Input */}
                                            <input
                                                type="text"
                                                value={mobile}
                                                onChange={(e) =>
                                                    setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                                                }
                                                placeholder="9876543210"
                                                maxLength="10"
                                                className="w-full min-w-0 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>


                                    {/* Buttons */}
                                    <div className="flex gap-2 pt-4">
                                        {editingDevotee !== null && (
                                            <button
                                                onClick={() => {
                                                    setEditingDevotee(null);
                                                    setCurrentDevotee({
                                                        name: '',
                                                        age: '',
                                                        gender: '',
                                                        category: '',
                                                        darshan: ''
                                                    });
                                                }}
                                                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                        <button
                                            onClick={handleAddDevotee}
                                            className="flex-1 px-6 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 font-medium"
                                        >
                                            {editingDevotee !== null ? 'Update Devotee' : 'Add Devotee'}
                                        </button>
                                    </div>

                                    {/* Error */}
                                    {error && (
                                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
                                            <AlertCircle className="text-red-600 mt-0.5" size={20} />
                                            <span className="text-red-700 text-sm">{error}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Added Devotees — NOW BELOW BUTTON */}
                                {savedDevotees.length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-4">
                                        <h3 className="font-semibold text-gray-800 mb-4">
                                            Added Devotees ({savedDevotees.length})
                                        </h3>
                                        <div className="space-y-3 max-h-80 overflow-y-auto">
                                            {savedDevotees.map((devotee, index) => (
                                                <div key={devotee.id} className="bg-white rounded-lg p-4 shadow-sm">
                                                    <div className="flex justify-between mb-2">
                                                        <h4 className="font-medium text-black">Devotee {index + 1}</h4>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => editDevotee(devotee)}
                                                                className="text-orange-600 text-sm"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => removeDevotee(devotee.id)}
                                                                className="text-red-600"
                                                            >
                                                                <X size={18} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="text-sm text-gray-600 space-y-1">
                                                        <p><strong>Name:</strong> {devotee.name}</p>
                                                        <p><strong>Age:</strong> {devotee.age}</p>
                                                        <p><strong>Gender:</strong> {devotee.gender}</p>
                                                        <p><strong>Category:</strong> {devotee.category}</p>
                                                        <p><strong>Darshan:</strong> {devotee.darshan}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>


                        <div className="flex justify-center">
                            <button
                                onClick={handleProceedToPayment}
                                className="  w-sm py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold text-lg shadow-lg"
                            >
                                Proceed to Payment →
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Payment Screen
    if (step === 'payment') {
        return (
            <div className="w-auto min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 p-4 sm:p-6 flex items-center justify-center">
                <div className="max-w-6xl mx-auto">
                    <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8">
                        <div className="mb-6 flex items-center gap-5 md:gap-40 ">
                            {/* Back button */}
                            <button
                                onClick={() => setStep('form')}
                                className=" flex items-center gap-1 bg-gray-300 md:p-2 rounded-lg  text-black hover:text-gray-800 hover:shadow-2xl transition-colors cursor-pointer"
                            >
                                <ArrowLeft />
                            </button>

                            {/* Title */}
                            <h1 className="md:text-2xl sm:text-3xl font-bold text-gray-800 text-center">
                                Complete Your Payment
                            </h1>
                        </div>




                        <div className={`grid gap-8 ${isFreeDarshan ? 'grid-cols-1 place-items-center' : 'md:grid-cols-2'
                            }`}>
                            {/* Left Column - Summary */}
                            <div className="space-y-4">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="font-semibold text-gray-800 mb-3">Registration Summary</h3>
                                    <p className="text-sm text-gray-600 mb-1">
                                        <strong>Mobile:</strong> +91 {mobile}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        <strong>Total Devotees:</strong> {savedDevotees.length}
                                    </p>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 max-h-80 overflow-y-auto">
                                    <h3 className="font-semibold text-gray-800 mb-3">Devotee Details</h3>
                                    <div className="space-y-3">
                                        {savedDevotees.map((devotee, index) => (
                                            <div key={devotee.id} className="bg-white rounded-lg p-3 shadow-sm">
                                                <h4 className="font-medium text-gray-800 mb-2">
                                                    Devotee {index + 1}
                                                </h4>
                                                <div className="text-xs text-gray-600 space-y-1">
                                                    <p><strong>Name:</strong> {devotee.name}</p>
                                                    <p><strong>Age:</strong> {devotee.age}</p>
                                                    <p><strong>Gender:</strong> {devotee.gender}</p>
                                                    <p><strong>Darshan:</strong> {devotee.darshan}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-orange-600 text-white rounded-lg p-4">
                                    <p className="text-sm mb-2">Total Amount</p>
                                    <p className="text-2xl font-bold">₹{totalAmount}</p>
                                    {/* <p className="text-sm opacity-90 mt-1">
                                        {savedDevotees.length} devotee(s) × ₹39
                                    </p> */}
                                </div>
                            </div>

                            {/* Right Column - Payment Options */}
                            <div className="space-y-4">
                                {!isFreeDarshan && (
                                    <>
                                        <h3 className="font-semibold text-gray-800 mb-4">
                                            Select Payment Mode
                                        </h3>

                                        {/* UPI */}
                                        <div
                                            onClick={() => setPaymentMode('upi')}
                                            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${paymentMode === 'upi'
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-300 hover:border-blue-300'
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <input type="radio" checked={paymentMode === 'upi'} readOnly />
                                                <div>
                                                    <p className="font-medium text-gray-800">UPI Payment</p>
                                                    <p className="text-sm text-gray-600">
                                                        Pay via Google Pay, PhonePe, Paytm, etc.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Cash */}
                                        <div
                                            onClick={() => setPaymentMode('cash')}
                                            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${paymentMode === 'cash'
                                                ? 'border-green-500 bg-green-50'
                                                : 'border-gray-300 hover:border-green-300'
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <input type="radio" checked={paymentMode === 'cash'} readOnly />
                                                <div>
                                                    <p className="font-medium text-gray-800">Cash Payment</p>
                                                    <p className="text-sm text-gray-600">
                                                        Pay in cash at the venue
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        {paymentMode === 'upi' && (
                                            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-6 mt-4">
                                                <h4 className="font-semibold text-gray-800 mb-3 text-center">
                                                    Scan & Pay
                                                </h4>
                                                <div className="text-center mb-4">
                                                    <div className="inline-flex items-center gap-2 text-3xl font-bold text-gray-800">
                                                        <IndianRupee size={32} />
                                                        {totalAmount}
                                                    </div>
                                                </div>

                                                <div className="bg-white rounded-lg p-6 mb-4 relative">
                                                    <div className="absolute top-2 left-2 w-6 h-6 border-l-2 border-t-2 border-blue-500"></div>
                                                    <div className="absolute top-2 right-2 w-6 h-6 border-r-2 border-t-2 border-blue-500"></div>
                                                    <div className="absolute bottom-2 left-2 w-6 h-6 border-l-2 border-b-2 border-blue-500"></div>
                                                    <div className="absolute bottom-2 right-2 w-6 h-6 border-r-2 border-b-2 border-blue-500"></div>

                                                    {qrLoading && (
                                                        <p className="text-center text-sm text-gray-500">
                                                            Generating QR...
                                                        </p>
                                                    )}

                                                    {qrUrl && (
                                                        <img
                                                            src={qrUrl}
                                                            alt="UPI QR Code"
                                                            className="w-48 h-48 mx-auto rounded"
                                                        />
                                                    )}

                                                </div>

                                                <p className="text-center text-sm text-gray-600 mb-4 font-mono">
                                                    UPI ID: 6260499299@okbizaxis
                                                </p>

                                                <button
                                                    onClick={downloadQR}
                                                    disabled={!qrUrl}
                                                    className="w-full py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                                >
                                                    <Download size={18} />
                                                    Download QR Code
                                                </button>

                                                {/* <div className="bg-blue-100 rounded-lg p-4 mt-4">
                                                    <p className="font-semibold text-gray-800 mb-2">
                                                        📱 Payment Instructions:
                                                    </p>
                                                    <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
                                                        <li>Open any UPI app on your phone</li>
                                                        <li>Scan the QR code above</li>
                                                        <li>Verify the amount ₹{totalAmount}</li>
                                                        <li>Complete the payment</li>
                                                        <li>Click Register button below</li>
                                                    </ol>
                                                </div> */}
                                            </div>
                                        )}

                                        {paymentMode === 'cash' && (
                                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 mt-4">
                                                <div className="text-center mb-4">
                                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-3">
                                                        <IndianRupee size={32} className="text-green-600" />
                                                    </div>
                                                    <h4 className="font-semibold text-gray-800 mb-2">
                                                        Cash Payment Selected
                                                    </h4>
                                                    <div className="text-3xl font-bold text-gray-800">
                                                        ₹{totalAmount}
                                                    </div>
                                                </div>

                                                <div className="bg-white rounded-lg p-4">
                                                    <p className="font-semibold text-gray-800 mb-2">
                                                        💡 Please Note:
                                                    </p>
                                                    <ul className="text-sm text-gray-700 space-y-2">
                                                        <li>• Please carry exact change if possible</li>
                                                        <li>• Payment to be made at the venue counter</li>
                                                        <li>• Keep your registration confirmation ready</li>
                                                        <li>• Cash payment counter opens at 6:00 AM</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                            </div>
                        </div>
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3 mt-6">
                                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                                <span className="text-red-700 text-sm">{error}</span>
                            </div>
                        )}

                        <div className="flex gap-4 mt-8 justify-center items-center">

                            <button
                                onClick={handleFinalSubmit}
                                disabled={(!paymentMode && !isFreeDarshan) || isSubmitting}
                                className={`
    ${isFreeDarshan ? 'px-6 py-2 text-base' : 'px-8 py-3 text-lg'}
    bg-orange-600 text-white rounded-lg
    hover:bg-orange-700 transition-colors font-semibold
    disabled:bg-gray-400 disabled:cursor-not-allowed
    ${isFreeDarshan ? 'mx-auto w-auto' : 'w-full'}
  `}
                            >
                                {isSubmitting ? 'Processing...' : 'Register'}
                            </button>

                        </div>
                    </div>
                </div>

                {/* Success Popup */}
                {showSuccessPopup && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-2xl p-8 shadow-xl text-center animate-pulse max-w-md mx-4">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check size={48} className="text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                Registration Successful!
                            </h2>
                            <p className="text-gray-600">
                                Your darshan booking has been confirmed
                            </p>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Success Screen
    if (step === 'success') {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-xl p-8 text-center max-w-md">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check size={48} className="text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        Registration Completed!
                    </h2>
                    <p className="text-gray-600 mb-6">
                        {paymentMode === 'upi'
                            ? 'Your registration is submitted. Please complete the payment to confirm your darshan booking.'
                            : 'Your cash payment registration has been submitted successfully. Please make the payment at the venue counter.'}
                    </p>
                    <button
                        onClick={resetForm}
                        className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold"
                    >
                        Register Another
                    </button>
                </div>
            </div>
        );
    }
};

export default DarshanRegistration;