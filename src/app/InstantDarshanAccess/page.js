'use client';
import React, { useState, useRef } from 'react';
import { Check, AlertCircle, X, Upload, Trash2 } from 'lucide-react';

const DarshanRegistration = () => {
    const [step, setStep] = useState('form');
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [currentDevotee, setCurrentDevotee] = useState({
        name: '',
        age: '',
        gender: '',
        category: '',
        darshan: '',
        mobile: '',
        aadhaar: null
    });
    const [savedDevotees, setSavedDevotees] = useState([]);
    const [editingDevotee, setEditingDevotee] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const topRef = useRef(null);
    const fileInputRef = useRef(null);

    const darshanOptions = {
        'Jyotirlingas': [
            'SHRI NAGESHWAR JYOTIRLINGA',
            'SHRI BHIMASHANKAR',
            'OMKARESHWAR',
            'SHRI TRIMBAKESHWAR MANDIR',
            'SHRI BAIDYANATH JYOTIRLINGA',
            'KEDARNATH'
        ],
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
            if (!validTypes.includes(file.type)) {
                setError('Please upload a valid file (JPG, PNG, or PDF)');
                return;
            }
            
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError('File size should be less than 5MB');
                return;
            }

            setCurrentDevotee({ ...currentDevotee, aadhaar: file });
            setError('');
        }
    };

    const removeAadhaar = () => {
        setCurrentDevotee({ ...currentDevotee, aadhaar: null });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleAddDevotee = () => {
        setError('');

        // No required fields - just add the devotee with whatever info is provided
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
            darshan: '',
            mobile: '',
            aadhaar: null
        });
        
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const editDevotee = (devotee) => {
        setCurrentDevotee({
            name: devotee.name,
            age: devotee.age,
            gender: devotee.gender,
            category: devotee.category,
            darshan: devotee.darshan,
            mobile: devotee.mobile,
            aadhaar: devotee.aadhaar
        });
        setEditingDevotee(devotee.id);
        topRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const removeDevotee = (id) => {
        setSavedDevotees(savedDevotees.filter(d => d.id !== id));
    };

    const handleFinalSubmit = async () => {
        setIsSubmitting(true);
        setError('');

        try {
            const formData = new FormData();
            
            // Prepare devotees array as JSON string
            const devoteesData = savedDevotees.map(devotee => ({
                name: devotee.name || "",
                age: devotee.age ? parseInt(devotee.age) : 0,
                gender: devotee.gender || "",
                category: devotee.category || "",
                darshan: devotee.darshan || "",
                contact_number: devotee.mobile || "NA"
            }));
            
            // Append devotees as JSON string
            formData.append('devotees', JSON.stringify(devoteesData));
            
            // Append payment mode (using "FREE" as default since payment is removed)
            formData.append('paymentMode', 'FREE');
            
            // Append each Aadhaar file with matching index
            savedDevotees.forEach((devotee, index) => {
                if (devotee.aadhaar) {
                    formData.append(`aadhar_${index}`, devotee.aadhaar);
                } else {
                    // Backend expects matching count, so we need to send a placeholder or handle this
                    // Create an empty file as placeholder
                    const emptyFile = new File([], 'no-aadhaar.txt', { type: 'text/plain' });
                    formData.append(`aadhar_${index}`, emptyFile);
                }
            });

            const response = await fetch(
                process.env.NEXT_PUBLIC_BACKEND_URL + '/shivratri-vr-darshan',
                {
                    method: 'POST',
                    body: formData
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

        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setStep('form');
        setCurrentDevotee({
            name: '',
            age: '',
            gender: '',
            category: '',
            darshan: '',
            mobile: '',
            aadhaar: null
        });
        setSavedDevotees([]);
        setEditingDevotee(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Registration Form
    if (step === 'form') {
        return (
            <div ref={topRef} className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 p-4 sm:p-6">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-xl shadow-xl border-b-4 border-orange-600 p-4 sm:p-6 mb-6 flex flex-col items-center justify-center">
                        <div className="w-fit flex justify-end flex-col text-center">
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
                                            Full Name (Optional)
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
                                            Age (Optional)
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
                                            Gender (Optional)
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
                                            Darshan Category (Optional)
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
                                            Select Darshan (Optional)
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

                                    {/* Aadhaar Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Aadhaar Card (Optional)
                                        </label>
                                        
                                        {!currentDevotee.aadhaar ? (
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 transition-colors">
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png,application/pdf"
                                                    onChange={handleFileUpload}
                                                    className="hidden"
                                                    id="aadhaar-upload"
                                                />
                                                <label
                                                    htmlFor="aadhaar-upload"
                                                    className="cursor-pointer flex flex-col items-center"
                                                >
                                                    <Upload className="text-gray-400 mb-2" size={32} />
                                                    <span className="text-sm text-gray-600">
                                                        Click to upload Aadhaar Card
                                                    </span>
                                                    <span className="text-xs text-gray-500 mt-1">
                                                        JPG, PNG or PDF (Max 5MB)
                                                    </span>
                                                </label>
                                            </div>
                                        ) : (
                                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <Check className="text-green-600" size={20} />
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-800">
                                                            {currentDevotee.aadhaar.name}
                                                        </p>
                                                        <p className="text-xs text-gray-600">
                                                            {(currentDevotee.aadhaar.size / 1024).toFixed(2)} KB
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={removeAadhaar}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Mobile */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Mobile Number (Optional)
                                        </label>

                                        <div className="flex items-center gap-2 w-full">
                                            {/* Country Code */}
                                            <div className="flex items-center px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 shrink-0">
                                                <span className="text-gray-600">+91</span>
                                            </div>

                                            {/* Mobile Input */}
                                            <input
                                                type="text"
                                                value={currentDevotee.mobile}
                                                onChange={(e) =>
                                                    setCurrentDevotee({ ...currentDevotee, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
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
                                                        darshan: '',
                                                        mobile: '',
                                                        aadhaar: null
                                                    });
                                                    if (fileInputRef.current) {
                                                        fileInputRef.current.value = '';
                                                    }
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

                                {/* Added Devotees */}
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
                                                        {devotee.name && <p><strong>Name:</strong> {devotee.name}</p>}
                                                        {devotee.age && <p><strong>Age:</strong> {devotee.age}</p>}
                                                        {devotee.gender && <p><strong>Gender:</strong> {devotee.gender}</p>}
                                                        {devotee.mobile && <p><strong>Mobile:</strong> +91 {devotee.mobile}</p>}
                                                        {devotee.category && <p><strong>Category:</strong> {devotee.category}</p>}
                                                        {devotee.darshan && <p><strong>Darshan:</strong> {devotee.darshan}</p>}
                                                        {devotee.aadhaar && (
                                                            <p className="flex items-center gap-1">
                                                                <strong>Aadhaar:</strong> 
                                                                <span className="text-green-600 flex items-center gap-1">
                                                                    <Check size={14} /> Uploaded
                                                                </span>
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>

                        <div className="flex justify-center mt-6">
                            <button
                                onClick={handleFinalSubmit}
                                disabled={isSubmitting}
                                className="px-8 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold text-lg shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? 'Processing...' : 'Complete Registration →'}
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
                        Your darshan registration has been submitted successfully. Thank you for choosing Tirth Ghumo.
                    </p>
                    <button
                        onClick={resetForm}
                        className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold mb-5"
                    >
                        Register Another
                    </button>
                    <button
                        onClick={() => router.push('/')}
                        className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold mt-2"
                    >
                        Home
                    </button>
                </div>
            </div>
        );
    }
};

export default DarshanRegistration;