"use client";

import { useState, useEffect } from "react";
import { Search, Shield, AlertCircle, CheckCircle, Clock, FileText, CreditCard, Lock, Building2, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";

export default function ChallanPage() {
  const { user } = useAuth();
  const [step, setStep] = useState<'lookup' | 'found' | 'redemption' | 'success'>('lookup');
  const [challanNumber, setChallanNumber] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [challanData, setChallanData] = useState<any>(null);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [govReference, setGovReference] = useState('');

  useEffect(() => {
    async function fetchPointsBalance() {
      try {
        const userId = user?.id || 'usr_citizen1';
        const response = await fetch(`/api/rewards/balance?userId=${encodeURIComponent(userId)}`);
        const data = await response.json();
        if (data.success && data.data?.balance !== undefined) {
          setUserPoints(data.data.balance);
        }
      } catch (error) {
        console.error('Error fetching citizen points balance:', error);
      }
    }
    fetchPointsBalance();
  }, [user?.id]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const params = new URLSearchParams();
      if (challanNumber.trim()) params.set('challanNumber', challanNumber.trim());
      if (vehicleNumber.trim()) params.set('vehicleNumber', vehicleNumber.trim());
      const res = await fetch(`/api/challan/lookup?${params.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setChallanData(json.data);
        setPointsToUse(Math.min(userPoints, json.data.fineAmount));
        setStep('found');
      } else {
        setErrorMsg(json.error || 'Challan not found. Try TN202400123456 or TN01AB1234.');
      }
    } catch (err) {
      setErrorMsg('Failed to look up challan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRedemption = async () => {
    if (!challanData || pointsToUse <= 0) {
      setErrorMsg('Select at least 1 point to redeem.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/challan/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challanNumber: challanData.challanNumber,
          pointsToUse,
          userId: user?.id || 'usr_citizen1',
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setUserPoints(json.data.updatedBalance ?? Math.max(0, userPoints - pointsToUse));
        setGovReference(json.data.transactionDetails?.governmentReference || `TN-CITIZEN-${Date.now()}`);
        setStep('success');
      } else {
        setErrorMsg(json.error || 'Redemption failed.');
      }
    } catch (err) {
      setErrorMsg('Network error during redemption.');
    } finally {
      setLoading(false);
    }
  };

  const calculateDiscount = () => {
    return Math.min(pointsToUse, challanData?.fineAmount || 0);
  };

  const calculateFinalAmount = () => {
    return Math.max(0, (challanData?.fineAmount || 0) - calculateDiscount());
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Official Government Header */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                <Building2 className="h-10 w-10 text-orange-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Government of Tamil Nadu</h1>
                <p className="text-sm opacity-90">Transport Department - E-Challan Services</p>
              </div>
            </div>
            <div className="text-right text-xs">
              <p className="font-semibold">Official Portal v2.1</p>
              <p className="opacity-90">Powered by TN-TREASURY-2.0</p>
            </div>
          </div>
        </div>
      </div>

      {/* Citizen Rewards Integration Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-center gap-2 text-sm">
            <Shield className="h-4 w-4" />
            <span className="font-semibold">CivicSafe Citizen Rewards Integration</span>
            <span className="opacity-75">|</span>
            <span>Use your citizen points for challan discount</span>
            <span className="ml-2 px-2 py-0.5 bg-white/20 rounded text-xs font-bold">
              {userPoints.toLocaleString()} Points Available
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Step 1: Challan Lookup */}
        {step === 'lookup' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Search className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">E-Challan Lookup</h2>
                  <p className="text-sm text-gray-600">Search for pending traffic challans</p>
                </div>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleLookup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Challan Number
                  </label>
                  <input
                    type="text"
                    value={challanNumber}
                    onChange={(e) => setChallanNumber(e.target.value)}
                    placeholder="e.g., TN202400123456"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>

                <div className="text-center text-sm text-gray-500">- OR -</div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vehicle Number
                  </label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    placeholder="e.g., TN01AB1234"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || (!challanNumber && !vehicleNumber)}
                  className="w-full py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Searching...' : 'Search Challan'}
                </button>
              </form>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold">Citizen Rewards Integration</p>
                    <p className="mt-1">If you have citizen points from verified safety reports, you can use them to get discounts on your traffic challan fine. 1 point = ₹1 discount.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sample Challan Numbers for Demo */}
            <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-amber-800 mb-2">Demo Test Data</p>
              <p className="text-xs text-amber-700">Use challan number <strong>TN202400123456</strong> or vehicle number <strong>TN01AB1234</strong> to see the citizen rewards discount in action.</p>
            </div>
          </div>
        )}

        {/* Step 2: Challan Found */}
        {step === 'found' && challanData && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Header */}
              <div className="bg-orange-600 text-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">E-Challan Details</h2>
                    <p className="text-sm opacity-90">Challan Number: {challanData.challanNumber}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold">₹{challanData.fineAmount}</div>
                    <div className="text-xs opacity-90">Original Amount</div>
                  </div>
                </div>
              </div>

              {/* Challan Details */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Vehicle Number</p>
                      <p className="text-lg font-semibold text-gray-900">{challanData.vehicleNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">License Number</p>
                      <p className="text-lg font-semibold text-gray-900">{challanData.licenseNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Violation Type</p>
                      <p className="text-lg font-semibold text-red-600">{challanData.violationType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Section</p>
                      <p className="text-lg font-semibold text-gray-900">{challanData.section}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Violation Date & Time</p>
                      <p className="text-lg font-semibold text-gray-900">{new Date(challanData.violationDate).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Location</p>
                      <p className="text-lg font-semibold text-gray-900">{challanData.violationLocation}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Issuing Authority</p>
                      <p className="text-lg font-semibold text-gray-900">{challanData.policeStation}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Due Date</p>
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-amber-500" />
                        <p className="text-lg font-semibold text-amber-600">{new Date(challanData.dueDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Official Notice */}
                <div className="mt-6 p-4 bg-gray-50 rounded border border-gray-200">
                  <p className="text-xs text-gray-600">
                    <strong>NOTICE:</strong> This is a computer-generated notice. Signature not required as per Section 139 of the Motor Vehicles Act, 2019.
                    This notice can be used as evidence of violation. Any false information may result in additional penalties under IPC Section 177.
                  </p>
                </div>
              </div>

              {/* Citizen Rewards Section */}
              <div className="border-t border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Shield className="h-8 w-8 text-blue-600" />
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Citizen Rewards Discount</h3>
                      <p className="text-sm text-gray-600">Use your points to reduce the fine amount</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Available Points</p>
                    <p className="text-2xl font-bold text-blue-600">{userPoints.toLocaleString()}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Points to Use (1 point = ₹1 discount)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max={Math.min(userPoints, challanData.fineAmount)}
                      value={pointsToUse}
                      onChange={(e) => setPointsToUse(parseInt(e.target.value))}
                      className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-sm text-gray-600 mt-1">
                      <span>0 points</span>
                      <span className="font-bold text-blue-600">{pointsToUse} points</span>
                      <span>{Math.min(userPoints, challanData.fineAmount)} points</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 p-4 bg-white rounded-lg">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Original Amount</p>
                      <p className="text-xl font-bold text-gray-900">₹{challanData.fineAmount}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Citizen Discount</p>
                      <p className="text-xl font-bold text-green-600">-₹{calculateDiscount()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Final Amount</p>
                      <p className="text-xl font-bold text-blue-600">₹{calculateFinalAmount()}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setStep('redemption')}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Apply Discount & Proceed to Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Redemption Confirmation */}
        {step === 'redemption' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Confirm Redemption</h2>
                  <p className="text-sm text-gray-600">Review and confirm citizen points redemption</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Redemption Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Challan Number:</span>
                      <span className="font-semibold">{challanData?.challanNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Points Being Used:</span>
                      <span className="font-semibold">{pointsToUse} pts</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Discount Applied:</span>
                      <span className="font-semibold text-green-600">₹{calculateDiscount()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Original Fine:</span>
                      <span className="font-semibold">₹{challanData?.fineAmount}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-900 font-semibold">Amount to Pay:</span>
                      <span className="font-bold text-xl text-blue-600">₹{calculateFinalAmount()}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <p className="font-semibold">Government Integration</p>
                      <p className="mt-1">Upon confirmation, your citizen points will be redeemed and the discount will be applied to your challan. You will receive a government reference number for the remaining payment.</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep('found')}
                    className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleRedemption}
                    disabled={loading}
                    className="flex-1 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-5 w-5" />
                        Confirm & Apply Discount
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 'success' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-green-600 text-white p-6 text-center">
                <CheckCircle className="h-16 w-16 mx-auto mb-4" />
                <h2 className="text-2xl font-bold">Discount Applied Successfully!</h2>
                <p className="text-sm opacity-90 mt-2">Citizen Rewards Redemption Complete</p>
              </div>

              <div className="p-8">
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <p className="text-sm text-green-700 mb-1">Government Reference Number</p>
                    <p className="text-2xl font-bold text-green-900">{govReference || `TN-CITIZEN-${Date.now()}`}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg text-center">
                      <p className="text-xs text-gray-600">Points Used</p>
                      <p className="text-xl font-bold text-gray-900">{pointsToUse}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg text-center">
                      <p className="text-xs text-gray-600">Discount Applied</p>
                      <p className="text-xl font-bold text-green-600">₹{calculateDiscount()}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-semibold">Next Steps</p>
                        <ul className="mt-2 space-y-1">
                          {calculateFinalAmount() > 0 ? (
                            <>
                              <li>• Pay remaining ₹{calculateFinalAmount()} through official TN Treasury portal</li>
                              <li>• Use reference number: <strong>{govReference || `TN-CITIZEN-${Date.now()}`}</strong></li>
                              <li>• Payment link valid for 24 hours</li>
                            </>
                          ) : (
                            <>
                              <li>• Challan fully paid with citizen points</li>
                              <li>• No additional payment required</li>
                              <li>• Receipt sent to registered email</li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => { setStep('lookup'); setChallanNumber(''); setVehicleNumber(''); setPointsToUse(0); setChallanData(null); }}
                      className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Search Another Challan
                    </button>
                    <a
                      href="/rewards"
                      className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center"
                    >
                      View Rewards Dashboard
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Official Footer */}
        <div className="mt-8 text-center text-xs text-gray-500">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Lock className="h-4 w-4" />
            <span>Official Government Portal</span>
          </div>
          <p>Government of Tamil Nadu - Transport Department | Powered by TN-TREASURY-2.0</p>
          <p className="mt-1">This service is integrated with CivicSafe Citizen Rewards Program for demo purposes</p>
          <p className="mt-2 text-gray-400">© 2024 Government of Tamil Nadu. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}