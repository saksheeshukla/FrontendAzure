import React, { useState, useEffect } from 'react';

// --- Notification Component ---
// A simple component to display transient success or error messages
function Notification({ message, type, onClose }) {
    if (!message) return null;

    const bgColor = type === 'success' ? '#28a745' : '#dc3545';
    const textColor = 'white';
    const borderColor = type === 'success' ? '#218838' : '#c82333';

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: bgColor,
            color: textColor,
            padding: '15px 25px',
            borderRadius: '8px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '15px',
            border: `1px solid ${borderColor}`
        }}>
            <span>{message}</span>
            <button onClick={onClose} style={{
                background: 'none',
                border: 'none',
                color: 'white',
                fontSize: '1.2em',
                cursor: 'pointer',
                fontWeight: 'bold'
            }}>&times;</button>
        </div>
    );
}

// --- FailedRunsTable Component ---
function FailedRunsTable({ runs, onSelectRun, onDrillDown, isDetailView }) {
    // Ensure 'runs' is an array before attempting to map
    if (!Array.isArray(runs) || runs.length === 0) {
        return <p className="no-runs-message">{isDetailView ? "No detailed failed activities for this job." : "No failed pipeline summaries to display."}</p>;
    }

    const columns = isDetailView ? [
        { header: 'Pipeline Name', accessor: 'PipelineName' },
        { header: 'Activity Run ID', accessor: 'RunId' },
        { header: 'Original Type', accessor: 'OriginalFailureType' },
        { header: 'Original Message', accessor: 'OriginalFailureMessage', truncate: 50 },
        { header: 'Custom Type', accessor: 'CustomFailureType', default: 'N/A' },
        { header: 'Custom Remarks', accessor: 'CustomRemarks', truncate: 50, default: 'N/A' },
        { header: 'Activity Type', accessor: 'ActivityTypesSnapshot', default: 'N/A' }, // Potential 'N/A' source
        { header: 'Status', accessor: 'Status', default: 'N/A' },
        { header: 'Environment', accessor: 'Environment', default: 'N/A' },
        { header: 'Run Type', accessor: 'RunType', default: 'N/A' },
        { header: 'Instance Type', accessor: 'InstanceType', default: 'N/A' },
        { header: 'Start Time', accessor: 'StartTime', format: 'datetime' },
        { header: 'End Time', accessor: 'EndTimeSnapshot', format: 'datetime', default: 'N/A' },
        { header: 'Duration', accessor: 'DurationSnapshot', default: 'N/A' },
        { header: 'Monitoring Link', accessor: 'MonitoringLink', isLink: true },
        { header: 'Action', accessor: 'actionButton' }
    ] : [
        { header: 'Orchestrator ID', accessor: 'OrchestratorJobId' },
        { header: 'Job Date', accessor: 'JobDate', format: 'date' },
        { header: 'Run Type', accessor: 'RunType' },
        { header: 'Environment', accessor: 'Environment' },
        { header: 'Overall Status', accessor: 'OverallStatus' },
        { header: 'Total Activities', accessor: 'TotalActivitiesInJob' },
        { header: 'Failed Activities', accessor: 'FailedActivities' },
        { header: 'Action', accessor: 'actionButton' }
    ];

    return (
        <div className="table-wrapper">
            <table className="failed-runs-table">
                <thead>
                    <tr>
                        {columns.map(col => <th key={col.accessor}>{col.header}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {runs.map((run, index) => (
                        <tr key={isDetailView ? run.RunId : `${run.OrchestratorJobId}-${index}`}>
                            {columns.map(col => {
                                if (col.accessor === 'actionButton') {
                                    return (
                                        <td key={col.accessor}>
                                            {isDetailView ? (
                                                <button onClick={() => onSelectRun(run)} className="action-button">
                                                    {run.CustomFailureType && run.CustomFailureType !== 'N/A' ? 'Update' : 'Classify'}
                                                </button>
                                            ) : (
                                                <button onClick={() => onDrillDown(run.OrchestratorJobId)} className="action-button">
                                                    View Details
                                                </button>
                                            )}
                                        </td>
                                    );
                                }

                                let value = run[col.accessor];
                                if (col.format === 'datetime' && value) {
                                    value = new Date(value).toLocaleString();
                                } else if (col.format === 'date' && value) {
                                    value = new Date(value).toLocaleDateString();
                                }

                                if (col.isLink && value) {
                                    return (
                                        <td key={col.accessor}>
                                            <a href={value} target="_blank" rel="noopener noreferrer">Link</a>
                                        </td>
                                    );
                                }

                                if (col.truncate && typeof value === 'string' && value.length > col.truncate) {
                                    value = value.substring(0, col.truncate) + '...';
                                }
                                
                                // Ensure 'N/A' is displayed for empty custom fields as per column default
                                const displayValue = value === null || value === undefined || value === '' ? (col.default || '') : value;

                                return <td key={col.accessor}>{displayValue}</td>;
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// --- ClassificationFormModal Component ---
function ClassificationFormModal({ selectedRun, customType, setCustomType, customRemarks, setCustomRemarks, handleClassify, onClose }) {
    if (!selectedRun) return null; // Don't render if no run is selected

    return (
        <div className="modal-overlay">
            <div className="modal-content classification-form">
                <h3>{selectedRun.CustomFailureType && selectedRun.CustomFailureType !== 'N/A' ? 'Update Classification' : 'Classify Activity'} for Run ID: {selectedRun.RunId}</h3>
                <label htmlFor="customType">Custom Failure Type:</label>
                <input
                    id="customType"
                    value={customType}
                    onChange={(e) => setCustomType(e.target.value)}
                    placeholder="e.g., Data Issue, Infrastructure Failure"
                />
                <label htmlFor="customRemarks">Custom Remarks:</label>
                <textarea
                    id="customRemarks"
                    value={customRemarks}
                    onChange={(e) => setCustomRemarks(e.target.value)}
                    placeholder="Add detailed remarks here..."
                />
                <div className="modal-actions">
                    <button onClick={handleClassify}>Submit Classification</button>
                    <button onClick={onClose} className="cancel-button">Cancel</button>
                </div>
            </div>
        </div>
    );
}

// --- Main App Component ---
export default function App() {
    const [summaryRuns, setSummaryRuns] = useState([]);
    const [detailRuns, setDetailRuns] = useState([]);
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [selectedRun, setSelectedRun] = useState(null); // Used for the modal form
    const [customType, setCustomType] = useState('');
    const [customRemarks, setCustomRemarks] = useState('');
    const [showClassificationModal, setShowClassificationModal] = useState(false); // State to control modal visibility
    const [isLoading, setIsLoading] = useState(false); // Loading state
    const [viewMode, setViewMode] = useState('summary'); // NEW: Controls which view is active ('summary' or 'details')

    // NEW: State for notification messages
    const [notificationMessage, setNotificationMessage] = useState(null);
    const [notificationType, setNotificationType] = useState(null);

    const [selectedPlatform, setSelectedPlatform] = useState('');
    const [selectedEnvironment, setSelectedEnvironment] = useState('');
    const [selectedRunType, setSelectedRunType] = useState('');

    const PLATFORM_OPTIONS = ["", "ADF", "Fabric"];
    const ENVIRONMENT_OPTIONS = ["", "MSIT", "DAILY", "DXT", "EDOG", "Central US cmap", "east us 2 cmap"];
    const RUN_TYPE_OPTIONS = ["", "UX", "Backend"];

    // Function to show a temporary notification
    const showNotification = (message, type) => {
        setNotificationMessage(message);
        setNotificationType(type);
        const timer = setTimeout(() => {
            setNotificationMessage(null);
            setNotificationType(null);
        }, 5000); // Notification disappears after 5 seconds
        return () => clearTimeout(timer); // Cleanup timer if component unmounts
    };

    const fetchSummaryRuns = async () => {
        setIsLoading(true);
        try {
            const query = new URLSearchParams({
                platform: selectedPlatform || '',
                environment: selectedEnvironment || '',
                runType: selectedRunType || ''
            }).toString();

            const response = await fetch(`https://pipelineremarks-ddbwdcbkgweecpfu.northeurope-01.azurewebsites.net/api/failed-runs?${query}`);
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            const data = await response.json();
            console.log("Frontend: Received summary data:", data);
            setSummaryRuns(data);
        } catch (error) {
            console.error("Error fetching summary runs:", error);
            setSummaryRuns([]);
            showNotification(`Failed to load summary runs: ${error.message}`, 'error'); // Show error notification
        } finally {
            setIsLoading(false);
        }
    };

    // MODIFIED: fetchDetailRuns now changes viewMode
    const fetchDetailRuns = async (jobId) => {
        setIsLoading(true);
        setSelectedJobId(jobId); // Set the Job ID immediately
        setViewMode('details'); // Switch to details view
        
        try {
            console.log(`Frontend: Fetching details for jobId: ${jobId}`);

            const response = await fetch(`https://pipelineremarks-ddbwdcbkgweecpfu.northeurope-01.azurewebsites.net/api/failed-run-details/${jobId}`);
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! Status: ${response.status}, Details: ${errorText}`);
            }
            const data = await response.json();
            console.log("Frontend: Received detail data:", data);
            
            if (Array.isArray(data) && data.length > 0) {
                // Diagnostic logs for specific fields
                console.log("Frontend: First detail run CustomFailureType:", data[0].CustomFailureType);
                console.log("Frontend: First detail run CustomRemarks:", data[0].CustomRemarks);
                console.log("Frontend: First detail run ActivityTypesSnapshot:", data[0].ActivityTypesSnapshot);
                console.log("Frontend: First detail run PipelineName:", data[0].PipelineName);
            }

            if (Array.isArray(data)) {
                setDetailRuns(data);
                console.log("Frontend: detailRuns state updated with data.");
            } else {
                console.warn("Frontend: Received non-array data for details, setting to empty array.", data);
                setDetailRuns([]);
            }

        } catch (error) {
            console.error("Frontend: Error fetching detail runs:", error);
            setDetailRuns([]);
            showNotification(`Failed to load run details: ${error.message}`, 'error'); // Show error notification
        } finally {
            setIsLoading(false);
        }
    };

    // NEW: Function to navigate back to the summary view
    const handleBackToSummary = () => {
        setSelectedJobId(null); // Clear selected job ID
        setDetailRuns([]);      // Clear detail runs
        setViewMode('summary'); // Switch back to summary view
        fetchSummaryRuns();     // Refresh summary data
    };

    const handleSelectRunForClassification = (run) => {
        setSelectedRun(run);
        setCustomType(run.CustomFailureType && run.CustomFailureType !== 'N/A' ? run.CustomFailureType : '');
        setCustomRemarks(run.CustomRemarks && run.CustomRemarks !== 'N/A' ? run.CustomRemarks : '');
        setShowClassificationModal(true);
    };

    const handleCloseClassificationModal = () => {
        setShowClassificationModal(false);
        setSelectedRun(null);
        setCustomType('');
        setCustomRemarks('');
    };

    const handleClassify = async () => {
        try {
            const response = await fetch(`https://pipelineremarks-ddbwdcbkgweecpfu.northeurope-01.azurewebsites.net/api/classify-run`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    RunId: selectedRun.RunId,
                    CustomFailureType: customType,
                    CustomRemarks: customRemarks
                    // ClassifiedBy: (optional, you can add a user ID here if authenticated)
                })
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! Status: ${response.status}, Details: ${errorText}`);
            }
            console.log("Classification submitted successfully!");
            showNotification(`Classification for Run ID ${selectedRun.RunId} updated successfully!`, 'success'); // Show success pop-up
            handleCloseClassificationModal();
            
            // Refresh detail view to show the latest classification
            fetchDetailRuns(selectedJobId); 
            
        } catch (error) {
            console.error("Error posting classification:", error);
            showNotification(`Failed to submit classification: ${error.message}`, 'error'); // Show error pop-up
        }
    };

    useEffect(() => {
        if (viewMode === 'summary') {
            fetchSummaryRuns();
        }
    }, [selectedPlatform, selectedEnvironment, selectedRunType, viewMode]); // Added viewMode to trigger fetch when switching back to summary

    return (
        <div className="app-container">
            <style>{`
                /* App.css styles moved here */
                body {
                    font-family: 'Inter', sans-serif;
                    margin: 0;
                    padding: 0;
                    background-color: #f4f7f6;
                    color: #333;
                }

                .app-container {
                    width: auto;
                    margin: 20px auto;
                    padding: 20px;
                    background-color: #fff;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
                    overflow-x: auto; /* Ensure horizontal scroll for smaller screens */
                }

                .app-header {
                    background-color: #2c3e50;
                    color: #fff;
                    padding: 25px 20px;
                    border-radius: 8px;
                    margin-bottom: 30px;
                    text-align: center;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }

                .app-header h1 {
                    margin: 0 0 10px;
                    font-size: 2.2em;
                    font-weight: 700;
                }

                .app-header p {
                    margin: 0;
                    font-size: 1.1em;
                    opacity: 0.9;
                }

                .app-main-content {
                    padding: 0 10px;
                }

                .table-section {
                    margin-bottom: 40px;
                    background-color: #fff;
                    padding: 25px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
                }

                .table-section h2 {
                    color: #2c3e50;
                    font-size: 1.8em;
                    margin-top: 0;
                    margin-bottom: 20px;
                    border-bottom: 2px solid #e0e0e0;
                    padding-bottom: 10px;
                }

                .filter-section {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 20px;
                    margin-bottom: 30px;
                    padding: 15px;
                    background-color: #f9f9f9;
                    border-radius: 8px;
                    border: 1px solid #eee;
                    align-items: flex-end;
                }

                .filter-group {
                    display: flex;
                    flex-direction: column;
                }

                .filter-group label {
                    margin-bottom: 8px;
                    font-weight: 600;
                    color: #555;
                }

                .filter-group select {
                    padding: 10px 15px;
                    border: 1px solid #ccc;
                    border-radius: 8px;
                    font-size: 1em;
                    min-width: 150px;
                    background-color: #fff;
                    appearance: none; /* Remove default arrow */
                    background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23000000%22%20d%3D%22M287%2C197.3L159.9%2C69.8c-4.8-4.8-12.5-4.8-17.3,0L5.4%2C197.3c-4.8,4.8-4.8,12.5,0,17.3l20.5,20.5c4.8,4.8,12.5,4.8,17.3,0l110.7-110.7c4.8-4.8,12.5-4.8,17.3,0l110.7,110.7c4.8,4.8,12.5,4.8,17.3,0l20.5-20.5C291.9,209.8,291.9,202.1,287,197.3z%22%2F%3E%3C%2Fsvg%3E');
                    background-repeat: no-repeat;
                    background-position: right 10px center;
                    background-size: 12px;
                    cursor: pointer;
                }

                .filter-buttons {
                    margin-top: 10px; /* Align with select elements */
                }

                .clear-filter-button {
                    padding: 10px 20px;
                    background-color: #e74c3c;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1em;
                    transition: background-color 0.3s ease, transform 0.2s ease;
                    box-shadow: 0 4px 8px rgba(231, 76, 60, 0.2);
                }

                .clear-filter-button:hover {
                    background-color: #c0392b;
                    transform: translateY(-2px);
                }

                .table-wrapper {
                    overflow-x: auto; /* Allows table to scroll horizontally on small screens */
                    border-radius: 10px;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                }

                .failed-runs-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                    font-size: 0.95em;
                    min-width: 800px; /* Ensure table doesn't shrink too much */
                }

                .failed-runs-table th,
                .failed-runs-table td {
                    padding: 12px 15px;
                    text-align: left;
                    border-bottom: 1px solid #ddd;
                }

                .failed-runs-table th {
                    background-color: #34495e;
                    color: white;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    position: sticky;
                    top: 0; /* Keeps header visible during scroll */
                    z-index: 1;
                }

                .failed-runs-table tbody tr:nth-child(even) {
                    background-color: #f8f8f8;
                }

                .failed-runs-table tbody tr:hover {
                    background-color: #f1f1f1;
                    transition: background-color 0.2s ease;
                }

                .action-button {
                    padding: 8px 15px;
                    background-color: #3498db;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 0.9em;
                    transition: background-color 0.3s ease, transform 0.2s ease;
                    box-shadow: 0 2px 4px rgba(52, 152, 219, 0.2);
                }

                .action-button:hover {
                    background-color: #2980b9;
                    transform: translateY(-1px);
                }

                .no-runs-message {
                    text-align: center;
                    padding: 30px;
                    color: #777;
                    font-size: 1.1em;
                    background-color: #f0f0f0;
                    border-radius: 8px;
                    margin-top: 20px;
                }

                .classification-form { /* Base styles for the form, now used by modal */
                    background-color: #f9f9f9;
                    padding: 25px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
                    margin-top: 40px; /* This margin will be ignored in modal context */
                    border: 1px solid #eee;
                }

                .classification-form h3 {
                    color: #2c3e50;
                    font-size: 1.6em;
                    margin-top: 0;
                    margin-bottom: 20px;
                    border-bottom: 1px solid #e0e0e0;
                    padding-bottom: 10px;
                }

                .classification-form label {
                    display: block;
                    margin-bottom: 8px;
                    font-weight: 600;
                    color: #555;
                }

                .classification-form input[type="text"],
                .classification-form textarea {
                    width: calc(100% - 22px); /* Account for padding */
                    padding: 10px;
                    margin-bottom: 15px;
                    border: 1px solid #ccc;
                    border-radius: 8px;
                    font-size: 1em;
                    box-sizing: border-box; /* Include padding in width */
                }

                .classification-form textarea {
                    min-height: 100px;
                    resize: vertical;
                }

                .classification-form button {
                    padding: 10px 20px;
                    background-color: #28a745;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1em;
                    transition: background-color 0.3s ease, transform 0.2s ease;
                    box-shadow: 0 4px 8px rgba(40, 167, 69, 0.2);
                    margin-right: 10px;
                }

                .classification-form button:hover {
                    background-color: #218838;
                    transform: translateY(-2px);
                }

                .classification-form .cancel-button {
                    background-color: #6c757d;
                    box-shadow: 0 4px 8px rgba(108, 117, 125, 0.2);
                }

                .classification-form .cancel-button:hover {
                    background-color: #5a6268;
                }

                .app-footer {
                    text-align: center;
                    margin-top: 40px;
                    padding: 20px;
                    color: #777;
                    font-size: 0.9em;
                    border-top: 1px solid #eee;
                }

                /* Modal specific styles */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.6);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000; /* Ensure it's on top */
                }

                .modal-content {
                    background-color: #fff;
                    padding: 30px;
                    border-radius: 12px;
                    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
                    max-width: 500px;
                    width: 90%;
                    transform: translateY(0);
                    transition: transform 0.3s ease-out;
                    position: relative;
                }

                .modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 20px;
                }

                .loading-indicator {
                    text-align: center;
                    padding: 20px;
                    font-size: 1.2em;
                    color: #3498db;
                }

                /* NEW: Back button style */
                .back-button {
                    padding: 10px 20px;
                    background-color: #6c757d; /* A neutral gray */
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1em;
                    transition: background-color 0.3s ease, transform 0.2s ease;
                    box-shadow: 0 4px 8px rgba(108, 117, 125, 0.2);
                    margin-bottom: 20px;
                }

                .back-button:hover {
                    background-color: #5a6268;
                    transform: translateY(-2px);
                }


                /* Responsive adjustments */
                @media (max-width: 768px) {
                    .app-container {
                        margin: 10px;
                        padding: 15px;
                    }

                    .app-header h1 {
                        font-size: 1.8em;
                    }

                    .app-header p {
                        font-size: 0.9em;
                    }

                    .filter-section {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .filter-group select {
                        width: 100%;
                    }

                    .failed-runs-table {
                        min-width: 600px; /* Adjust as needed */
                    }
                }
            `}</style>
            <header className="app-header">
                <h1>Pipeline Failure Classification Dashboard</h1>
                <p>View, filter, and classify failed pipeline activities.</p>
            </header>
            <main className="app-main-content">
                <div className="table-section table-section-full-width">
                    {viewMode === 'summary' && (
                        <>
                            <h2>Filter & Failed Pipeline Summaries</h2>
                            {isLoading ? (
                                <p className="loading-indicator">Loading summaries...</p>
                            ) : (
                                <div className="filter-section">
                                    <div className="filter-group">
                                        <label htmlFor="platform-filter">Platform:</label>
                                        <select id="platform-filter" value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)}>
                                            {PLATFORM_OPTIONS.map(option => (
                                                <option key={option} value={option}>{option || "All"}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="filter-group">
                                        <label htmlFor="environment-filter">Environment:</label>
                                        <select id="environment-filter" value={selectedEnvironment} onChange={(e) => setSelectedEnvironment(e.target.value)}>
                                            {ENVIRONMENT_OPTIONS.map(option => (
                                                <option key={option} value={option}>{option || "All"}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="filter-group">
                                        <label htmlFor="runtype-filter">Run Type:</label>
                                        <select id="runtype-filter" value={selectedRunType} onChange={(e) => setSelectedRunType(e.target.value)}>
                                            {RUN_TYPE_OPTIONS.map(option => (
                                                <option key={option} value={option}>{option || "All"}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="filter-buttons">
                                        <button onClick={() => {
                                            setSelectedPlatform('');
                                            setSelectedEnvironment('');
                                            setSelectedRunType('');
                                        }} className="clear-filter-button">Clear Filters</button>
                                    </div>
                                </div>
                            )}

                            {isLoading ? (
                                <p className="loading-indicator">Loading summaries...</p>
                            ) : (
                                <FailedRunsTable
                                    runs={summaryRuns}
                                    onDrillDown={fetchDetailRuns}
                                    onSelectRun={() => {}} // Not used in summary view
                                    isDetailView={false}
                                />
                            )}
                        </>
                    )}

                    {viewMode === 'details' && selectedJobId && ( // Only render this section if in details mode and a job ID is selected
                        <>
                            <button onClick={handleBackToSummary} className="back-button">← Back to Summaries</button>
                            <h2>Detailed Failed Activities for Job ID: {selectedJobId}</h2>
                            {isLoading ? (
                                <p className="loading-indicator">Loading details...</p>
                            ) : (
                                <FailedRunsTable
                                    runs={detailRuns}
                                    onSelectRun={handleSelectRunForClassification} // Use the new handler
                                    onDrillDown={() => {}} // Not used in detail view
                                    isDetailView={true}
                                />
                            )}
                        </>
                    )}

                    {showClassificationModal && (
                        <ClassificationFormModal
                            selectedRun={selectedRun}
                            customType={customType}
                            setCustomType={setCustomType}
                            customRemarks={customRemarks}
                            setCustomRemarks={setCustomRemarks}
                            handleClassify={handleClassify}
                            onClose={handleCloseClassificationModal}
                        />
                    )}
                </div>
                <Notification message={notificationMessage} type={notificationType} onClose={() => setNotificationMessage(null)} />
            </main>
            <footer className="app-footer">
                <p>&copy; 2024 Your Company. All rights reserved.</p>
            </footer>
        </div>
    );
}
