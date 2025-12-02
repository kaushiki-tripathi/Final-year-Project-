import React, { useState, useEffect } from "react";
import { FaGlobe, FaPlay, FaStop, FaRedoAlt, FaSync,FaDownload } from "react-icons/fa";

const LiveTrackerControl = () => {
  const [missionData, setMissionData] = useState({
    reportId: "",
    incidentType: "",
    victimName: "",
    incidentLocation: "",
    adminNote: "",
    agentName: "",
    badgeId: "",
    agentRole: "",
    dutyZone: "",
  });
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [trackingError, setTrackingError] = useState(null);
  const trackingIntervalRef = React.useRef(null);

  useEffect(() => {
    // Check if logged-in user and their role
    try {
      const user = JSON.parse(sessionStorage.getItem('user'));
      setIsLoggedIn(!!user);
      setIsAdmin(user && user.role === 'Admin');
    } catch {
      setIsLoggedIn(false);
      setIsAdmin(false);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMissionData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStartBroadcast = () => {
    setIsBroadcasting(true);
    console.log('Broadcast started for mission:', missionData.reportId);
    // TODO: Send location broadcast request to backend
  };

  const handleStopBroadcast = () => {
    setIsBroadcasting(false);
    console.log('Broadcast stopped for mission:', missionData.reportId);
    // TODO: Send stop broadcast request to backend
  };

  const handleStartTracking = () => {
    if (!missionData.reportId) {
      alert('Please enter a Report ID to start tracking.');
      return;
    }
    setIsTracking(true);
    setTrackingError(null);
    setTrackingData(null);
    console.log('Live tracking started for report:', missionData.reportId);
    
    // Fetch initial tracking data immediately
    fetchTrackingData();
    
    // Set interval to refresh every 5 seconds
    trackingIntervalRef.current = setInterval(() => {
      fetchTrackingData();
    }, 5000);
  };

  const fetchTrackingData = async () => {
    try {
      const response = await fetch(`/api/reports/${missionData.reportId}`, {
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('accessToken')}`,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch tracking data');
      }
      const data = await response.json();
      setTrackingData(data);
      setTrackingError(null);
    } catch (err) {
      console.error('Error fetching tracking data:', err);
      setTrackingError('Failed to fetch tracking data. Retrying...');
    }
  };

  const handleStopTracking = () => {
    setIsTracking(false);
    setTrackingData(null);
    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }
    console.log('Live tracking stopped');
  };

  const handleReset = () => {
    setMissionData({
      reportId: "",
      incidentType: "",
      victimName: "",
      incidentLocation: "",
      adminNote: "",
      agentName: "",
      badgeId: "",
      agentRole: "",
      dutyZone: "",
    });
    setIsTracking(false);
    setTrackingData(null);
    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }
    console.log('Form reset');
  };

  const handleRefreshStatus = () => {
    console.log('Refreshing tracking status...');
    // TODO: Manually trigger status refresh
  };

  const handleSaveFavorite = () => {
    console.log('Saving train/mission as favorite:', missionData.reportId);
    // TODO: Save favorite to user profile/backend
  };

  const handleDownloadReport = () => {
    console.log('Downloading report for:', missionData.reportId);
    // TODO: Generate and download PDF/CSV report
  };

  const handleShareStatus = () => {
    const shareText = `Tracking Status for ${missionData.reportId}: ${missionData.incidentLocation}`;
    // TODO: Implement WhatsApp/SMS share functionality
    console.log('Sharing:', shareText);
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 py-12 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-10">
            <h1 className="text-5xl font-bold text-white tracking-tight">
                Live Tracking Control
            </h1>
            <p className="mt-4 text-xl text-gray-100">
                Start the mission broadcast to track location in real-time.
            </p>
        </div>
      <div className="mx-auto max-w-2xl border border-teal-100 mt-10 bg-white shadow-2xl rounded-2xl p-8 space-y-8">
        <h2 className="text-xl font-bold text-emerald-900 flex items-center gap-2 mb-4">
          <FaGlobe className="text-teal-600" />
          Mission Details
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Report/Emergency ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="reportId"
              placeholder="Enter Report ID"
              value={missionData.reportId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Incident Type <span className="text-red-500">*</span>
            </label>
            <select
              name="incidentType"
              placeholder="Select Type"
              value={missionData.incidentType}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              required
            >
              <option value="">Emergency Type</option>
              <option value="Medical">Medical</option>
              <option value="Theft">Theft</option>
              <option value="Harassment/Assault">Harassment/Assault</option>
              <option value="Fire/Safety Hazard">Fire/Safety Hazard</option>
              <option value="SOS Emergency">SOS Emergency</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Victim Name
            </label>
            <input
              type="text"
              name="victimName"
              placeholder="If available"
              value={missionData.victimName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Incident Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="incidentLocation"
              placeholder="Enter Location"
              value={missionData.incidentLocation}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Admin Note / Instructions
            </label>
            <textarea
              name="adminNote"
              value={missionData.adminNote}
              onChange={handleChange}
              placeholder="Additional action instructions..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              rows="3"
            />
          </div>

          <h3 className="text-lg font-bold text-gray-800 mt-6">
            Agent Information
          </h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agent Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="agentName"
              placeholder="Enter Agent Name"
              value={missionData.agentName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Badge ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="badgeId"
              placeholder="Enter Badge ID"
              value={missionData.badgeId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agent Role
            </label>
            <select
              name="agentRole"
              value={missionData.agentRole}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            >
              <option value="">Select Role</option>
              <option value="Constable">Constable</option>
              <option value="RPF Officer">RPF Officer</option>
              <option value="Inspector">Inspector</option>
              <option value="Supervisor">Supervisor</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duty Zone / Station
            </label>
            <input
              type="text"
              name="dutyZone"
              value={missionData.dutyZone}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>


        {/* Live Tracking Controls - Must-Have */}
        <div className="border-t pt-6 space-y-3">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Live Tracking
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {!isTracking ? (
              <button
                onClick={handleStartTracking}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md"
              >
                <FaPlay /> Start Live Tracking
              </button>
            ) : (
              <button
                onClick={handleStopTracking}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md"
              >
                <FaStop /> Stop Tracking
              </button>
            )}
            <button
              onClick={handleReset}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md"
            >
              <FaRedoAlt /> Reset
            </button>
          </div>
        </div>

        {/* Additional Controls - Useful & Optional */}
        <div className="border-t pt-6 space-y-3">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Additional Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleRefreshStatus}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 rounded-lg transition flex items-center justify-center gap-1 shadow-md text-sm"
              title="Manually refresh if automatic update delays"
            >
              <FaSync /> Refresh
            </button>
            
            <button
              onClick={handleDownloadReport}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition flex items-center justify-center gap-1 shadow-md text-sm"
              title="Download last known train status as PDF/CSV"
            >
              <FaDownload /> Download
            </button>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTrackerControl;
