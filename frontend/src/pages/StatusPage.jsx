import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaSpinner } from "react-icons/fa";
import { getMyReports } from "../api/apiService";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

const StatusPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const response = await getMyReports();
        const sorted = response.data.sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );
        setReports(sorted);
      } catch (err) {
        setError("Failed to fetch report history.");
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const activeReport = reports.find(
    (r) => r.status === "Pending" || r.status === "Acknowledged"
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <div className="bg-gray-800/80 backdrop-blur-md p-6 md:p-10 rounded-xl shadow-2xl text-center w-full max-w-2xl border border-gray-700">
        <div className="text-teal-400 mb-4 animate-spin-slow">
          <FaSpinner size={70} />
        </div>
        <h1 className="text-2xl md:text-4xl font-bold mb-3">
          Your SOS Alert Has Been Sent
        </h1>
        <p className="text-base text-gray-400 max-w-lg mx-auto">
          We have successfully received your emergency report. Railway
          authorities have been notified and are processing your request.
        </p>
        <div className="mt-6 text-sm text-gray-500">
          <p>Please stay calm and keep your phone accessible.</p>
        </div>

        {/* Report History Section */}
        <div className="mt-10 text-left">
          <h2 className="text-xl md:text-2xl font-bold text-white mb-4">
            Your Emergency Report History
          </h2>
          {loading ? (
            <div className="text-center text-teal-300">Loading history...</div>
          ) : error ? (
            <div className="text-center text-red-400">{error}</div>
          ) : reports.length === 0 ? (
            <div className="text-center text-gray-400">No reports found.</div>
          ) : (
            <ul className="space-y-3">
              {reports.map((report) => {
                const isActive = report._id === activeReport?._id;
                return (
                  <li
                    key={report._id}
                    className={`p-3 rounded-lg shadow bg-gray-700/50 backdrop-blur-sm 
                      flex flex-col sm:flex-row sm:items-center justify-between gap-2
                      ${isActive ? "border-2 border-teal-400" : "border border-gray-600"}`}
                  >
                    <div>
                      <div className="font-semibold text-teal-200">
                        Report #{report._id.slice(-6)}
                      </div>
                      <div className="text-xs text-gray-300">
                        {format(new Date(report.timestamp), "PPP p")}
                      </div>
                      <div className="mt-1 text-sm text-gray-100">
                        Type:{" "}
                        {report.emergencyType === "SOS_ALERT"
                          ? "Detailed Report": "SOS Emergency"}
                      </div> 
                      <div className="mt-1 text-sm text-gray-100">
                        Status:{" "}
                        <span
                          className={`font-bold ${
                            report.status === "Resolved"
                              ? "text-green-400"
                              : report.status === "Acknowledged"
                              ? "text-yellow-300"
                              : "text-red-400"
                          }`}
                        >
                          {report.status}
                        </span>
                      </div>
                    </div>
                    {isActive && (
                      <button
                        className="mt-2 sm:mt-0 bg-teal-500 text-white font-bold py-1 px-4 rounded-lg hover:bg-teal-700 transition text-sm cursor-pointer"
                        onClick={() => navigate(`/status?report=${report._id}`)}
                      >
                        View Live Status
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusPage;