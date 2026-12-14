"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AlertTriangle, MapPin, Phone, User, Navigation, Clock, CheckCircle, XCircle, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface SOSAlert {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string | null;
  urgency: string;
  type: string;
  status: string;
  latitude: number;
  longitude: number;
  address: string | null;
  description: string | null;
  mobileNumber: string | null;
  createdAt: number;
  officerId: string | null;
  responseNotes: string | null;
}

export function SOSNotificationCenter() {
  const [alerts, setAlerts] = useState<SOSAlert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<SOSAlert | null>(null);
  const [loading, setLoading] = useState(true);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    fetchActiveAlerts();
    // Poll for new alerts every 10 seconds
    const interval = setInterval(fetchActiveAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchActiveAlerts = async () => {
    try {
      const response = await fetch('/api/sos?status=active,responding', { cache: 'no-store' });
      const data = await response.json();
      if (data.success) {
        setAlerts(data.data);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching SOS alerts:', error);
      setLoading(false);
    }
  };

  const handleRespond = async (alertId: string) => {
    setRespondingTo(alertId);
    try {
      const response = await fetch(`/api/sos/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'responding', officerId: user?.id }),
      });

      const data = await response.json();
      if (data.success) {
        const updatedAlerts = alerts.map(alert =>
          alert.id === alertId ? { ...alert, status: 'responding', officerId: user?.id || alert.officerId } : alert
        );
        setAlerts(updatedAlerts);
        if (selectedAlert?.id === alertId) {
          setSelectedAlert({ ...selectedAlert, status: 'responding', officerId: user?.id || selectedAlert.officerId });
        }
        fetchActiveAlerts();
      }
    } catch (error) {
      console.error('Error responding to alert:', error);
    } finally {
      setRespondingTo(null);
    }
  };

  const handleResolve = async (alertId: string, notes: string) => {
    try {
      const response = await fetch(`/api/sos/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved', responseNotes: notes }),
      });

      const data = await response.json();
      if (data.success) {
        // Remove from active alerts
        setAlerts(alerts.filter(alert => alert.id !== alertId));
        if (selectedAlert?.id === alertId) {
          setSelectedAlert(null);
        }
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const handleFalseAlarm = async (alertId: string) => {
    try {
      const response = await fetch(`/api/sos/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'false_alarm' }),
      });

      const data = await response.json();
      if (data.success) {
        // Remove from active alerts
        setAlerts(alerts.filter(alert => alert.id !== alertId));
        if (selectedAlert?.id === alertId) {
          setSelectedAlert(null);
        }
      }
    } catch (error) {
      console.error('Error marking as false alarm:', error);
    }
  };

  const urgencyConfig = {
    low: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" },
    medium: { color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" },
    high: { color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300" },
    critical: { color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" },
  };

  const typeConfig = {
    harassment: "Harassment",
    medical: "Medical Emergency",
    accident: "Accident",
    theft: "Theft/Robbery",
    other: "Other Emergency"
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-700 dark:text-gray-300">Loading emergency alerts...</p>
        </div>
      </div>
    );
  }

  // No active alerts
  if (alerts.length === 0) {
    return null;
  }

  return (
    <>
      {/* Alert Banner */}
      <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50">
        <div className="bg-red-600 text-white rounded-xl shadow-2xl p-4 animate-pulse">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 animate-bounce" />
            <div className="flex-1">
              <p className="font-bold text-sm">{alerts.length} Active Emergency Alert{alerts.length > 1 ? 's' : ''}</p>
              <p className="text-xs text-red-100">Tap to view details</p>
            </div>
            <button
              onClick={() => setSelectedAlert(alerts[0])}
              className="px-3 py-1 bg-white text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors"
            >
              View
            </button>
          </div>
        </div>
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="h-8 w-8 animate-pulse" />
                    <h2 className="text-2xl font-bold">EMERGENCY SOS ALERT</h2>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-red-100">
                    <Clock className="h-4 w-4" />
                    <span>{new Date(selectedAlert.createdAt).toLocaleString()}</span>
                    <span>•</span>
                    <span className="font-semibold">{typeConfig[selectedAlert.type as keyof typeof typeConfig]}</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedAlert(null)}
                  className="p-2 hover:bg-red-500 rounded-lg transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* Left Column - User Information */}
              <div className="space-y-4">
                {/* User Details Card */}
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-3 mb-3">
                    <User className="h-5 w-5 text-red-600 dark:text-red-400" />
                    <h3 className="font-bold text-gray-900 dark:text-white">Citizen Details</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Name:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{selectedAlert.userName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Email:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedAlert.userEmail}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Phone:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">{selectedAlert.userPhone || 'N/A'}</span>
                        <a
                          href={`tel:${selectedAlert.userPhone || ''}`}
                          className="p-1 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                        >
                          <Phone className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location Card */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-3 mb-3">
                    <MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <h3 className="font-bold text-gray-900 dark:text-white">Location Details</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Navigation className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-gray-700 dark:text-gray-300">
                        {selectedAlert.latitude.toFixed(6)}, {selectedAlert.longitude.toFixed(6)}
                      </span>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                      <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                        {selectedAlert.address || 'Address not available'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {selectedAlert.description && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center gap-3 mb-2">
                    <MessageSquare className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    <h3 className="font-bold text-gray-900 dark:text-white">Details</h3>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{selectedAlert.description}</p>
                </div>
                )}
              </div>

              {/* Right Column - Map and Actions */}
              <div className="space-y-4">
                {/* Live Location Map */}
                <div className="bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600">
                  <div className="bg-gray-800 text-white px-4 py-2 text-sm font-semibold flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-red-400" />
                    <span>Live Location</span>
                  </div>
                  <div className="relative h-64">
                    {/* Static map placeholder - in production would use real map */}
                    <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2 animate-bounce">
                          <MapPin className="h-8 w-8 text-white" />
                        </div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Emergency Location
                        </p>
                        <a
                          href={`https://www.google.com/maps?q=${selectedAlert.latitude},${selectedAlert.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors"
                        >
                          <Navigation className="h-3 w-3" />
                          Open in Google Maps
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  {selectedAlert.status === 'active' ? (
                    <button
                      onClick={() => handleRespond(selectedAlert.id)}
                                                      disabled={respondingTo === selectedAlert.id}
                                                      className={cn(
                                                        "w-full py-3 px-4 rounded-xl font-semibold text-white shadow-lg transition-all",
                                                        "bg-green-600 hover:bg-green-700 active:scale-95",
                                                        "disabled:opacity-50 disabled:cursor-not-allowed"
                                                      )}
                                                    >
                                                      {respondingTo === selectedAlert.id ? (
                                                        <span className="flex items-center justify-center gap-2">
                                                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                          Responding...
                                                        </span>
                                                      ) : (
                                                        <span className="flex items-center justify-center gap-2">
                                                          <CheckCircle className="h-5 w-5" />
                                                          Accept & Respond
                                                        </span>
                                                      )}
                                                    </button>
                                                  ) : (
                                                    <div className="bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 py-3 px-4 rounded-xl font-semibold text-center flex items-center justify-center gap-2">
                                                      <CheckCircle className="h-4 w-4 shrink-0" />
                                                      <span>You are responding to this alert</span>
                                                    </div>
                                                  )}

                                                  <div className="grid grid-cols-2 gap-2">
                                                    <button
                                                      onClick={() => {
                                                        const notes = prompt("Enter resolution notes:");
                                                        if (notes) handleResolve(selectedAlert.id, notes);
                                                      }}
                                                      className="py-3 px-4 rounded-xl font-semibold text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                                                    >
                                                      Mark Resolved
                                                    </button>
                                                    <button
                                                      onClick={() => {
                                                        if (confirm("Mark this as a false alarm?")) {
                                                          handleFalseAlarm(selectedAlert.id);
                                                        }
                                                      }}
                                                      className="py-3 px-4 rounded-xl font-semibold text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                                                    >
                                                      False Alarm
                                                    </button>
                                                  </div>

                                                  <a
                                                    href={`tel:${selectedAlert.userPhone || '100'}`}
                                                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white bg-red-600 hover:bg-red-700 transition-all"
                                                  >
                                                    <Phone className="h-5 w-5" />
                                                    Call Citizen
                                                  </a>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </>
                                  );
                                }