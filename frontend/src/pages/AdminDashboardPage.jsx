import React, { useState, useEffect } from "react";
import { FaEye, FaFilter, FaRedo } from "react-icons/fa"; // Added icons for filter
import { Link, useNavigate } from "react-router-dom";
import { getAllReports } from "../api/apiService";
import { formatDistanceToNow } from "date-fns";

const StatusBadge = ({ status }) => {
  // Added 'Urgent' status style for clarity
  const styles = {
    Pending: "bg-yellow-100 text-yellow-800",
    Urgent: "bg-red-200 text-red-800 animate-pulse-slow", // Highlight Urgent status
    Acknowledged: "bg-blue-100 text-blue-800",
    Resolved: "bg-green-100 text-green-800",
  };
  return (
    <span
      className={`px-3 py-1 text-sm font-semibold rounded-full ${
        styles[status] || "bg-gray-100 text-gray-800"
      }`}
    >
            {status}   {" "}
    </span>
  );
};

const allStatuses = ["All", "Pending", "Urgent", "Acknowledged", "Resolved"];
const allEmergencyTypes = [
  "All",
  "SOS Emergency",
  "Medical",
  "Theft",
  "Harassment/Assault",
  "Fire/Safety Hazard",
];

const AdminDashboardPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- NEW STATE FOR FILTERS ---
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [isRefreshing, setIsRefreshing] = useState(false);
  // -----------------------------

  const navigate = useNavigate();

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await getAllReports();
      setReports(response.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError("Time out. Please login again");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Function to refresh the reports manually (used for the refresh button)
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchReports();
    setIsRefreshing(false);
  };

  // --- NEW LOGIC: Filter the reports based on state ---
  const filteredReports = reports.filter((report) => {
    // Filter by Status
    const statusMatch =
      filterStatus === "All" || report.status === filterStatus;

    // Filter by Type
    const typeToMatch =
      filterType === "SOS Emergency" ? "SOS Emergency" : filterType;
    const typeMatch =
      filterType === "All" || report.emergencyType === typeToMatch;

    return statusMatch && typeMatch;
  });
  // -----------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 py-12 lg:py-20">
                   {" "}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                 {" "}
        <h1 className="text-4xl font-bold text-white ">Admin Dashboard</h1>     
           {" "}
        <p className="mt-1 text-gray-100">
                      Live emergency reports from across the railway network.  
                 {" "}
        </p>
               {" "}
      </div>
      {/* --- NEW FILTER AND CONTROL BAR --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white p-4 rounded-lg shadow-md flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <FaFilter className="text-gray-600" />
            <span className="text-gray-800 font-medium hidden sm:inline">
              Filter Reports:
            </span>
          </div>

          {/* Status Filter Dropdown */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 text-sm"
          >
            {allStatuses.map((status) => (
              <option key={status} value={status}>
                {status} Status
              </option>
            ))}
          </select>

          {/* Emergency Type Filter Dropdown */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-teal-500 focus:border-teal-500 text-sm"
          >
            {allEmergencyTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="bg-teal-600 text-white p-2 rounded-lg hover:bg-teal-700 transition flex items-center gap-2 text-sm disabled:bg-gray-400 cursor-pointer"
          >
            <FaRedo className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>
      </div>
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
               {" "}
        <div className="bg-white shadow-xl rounded-lg overflow-x-auto">
                   {" "}
          {loading && <p className="p-6 text-center">Loading reports...</p>}   
               {" "}
          {error && <p className="p-6 text-center text-red-600">{error}</p>}
          {!loading && !error && filteredReports.length === 0 && (
            <p className="p-6 text-center text-gray-500">
              No reports match the current filters.
            </p>
          )}
                   {" "}
          {!loading && !error && filteredReports.length > 0 && (
            <table className="min-w-full divide-y divide-gray-200">
                           {" "}
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-9 py-3 text-left text-x font-bold text-gray-700 uppercase tracking-wider">
                                        Status      
                  </th>
                                   {" "}
                  <th className="px-5 py-3 text-left text-x font-bold text-gray-700 uppercase tracking-wider">
                                        Emergency Type                  {" "}
                  </th>
                                   {" "}
                  <th className="px-6 py-3 text-left text-x font-bol text-gray-700 uppercase tracking-wider hidden md:table-cell">
                                        Passenger Name                  {" "}
                  </th>
                                   {" "}
                  <th className="px-6 py-3 text-left text-x font-bold text-gray-700 uppercase tracking-wider hidden md:table-cell">
                                        Train No.                  {" "}
                  </th>
                                   {" "}
                  <th className="px-6 py-3 text-left text-x font-bold text-gray-700 uppercase tracking-wider hidden sm:table-cell">
                                        Reported                  {" "}
                  </th>
                                   {" "}
                  <th className="px-6 py-3 text-left text-x text-gray-700 uppercase tracking-wider font-bold">
                                        Actions                  {" "}
                  </th>
                                 {" "}
                </tr>
                             {" "}
              </thead>
                           {" "}
              <tbody className="bg-white divide-y divide-gray-200">
                               {" "}
                {filteredReports.map((report) => (
                  <tr key={report._id} className="hover:bg-gray-50">
                                       {" "}
                    <td className="px-6 py-4 whitespace-nowrap">
                                           {" "}
                      <StatusBadge status={report.status} />                   {" "}
                    </td>
                                       {" "}
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-800">
                                            {report.emergencyType}             
                           {" "}
                    </td>
                                       {" "}
                    <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                                            {report.passengerDetails.name}     
                                   {" "}
                    </td>
                                       {" "}
                    <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                                            {report.trainDetails.trainNumber}   
                                     {" "}
                    </td>
                                       {" "}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                                           {" "}
                      {formatDistanceToNow(new Date(report.timestamp), {
                        addSuffix: true,
                      })}
                                         {" "}
                    </td>
                                       {" "}
                    <td className="px-6 py-4 whitespace-nowrap">
                                           {" "}
                      <Link
                        to={`/admin/report/${report._id}`}
                        className="text-teal-600 hover:text-teal-900 flex items-center gap-2"
                      >
                                                <FaEye />
                        <span className="hidden sm:inline">View Details</span> 
                      </Link>
                                         {" "}
                    </td>
                                     {" "}
                  </tr>
                ))}
                             {" "}
              </tbody>
                         {" "}
            </table>
          )}
                 {" "}
        </div>
             {" "}
      </main>
         {" "}
    </div>
  );
};

export default AdminDashboardPage;
