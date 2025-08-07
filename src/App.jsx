import React, { useState, useMemo } from 'react';

// Default schedule JSON data provided by the user
const defaultScheduleJson = {
  "trainNumber": "16527",
  "trainName": "YPR KANNUR EXP",
  "stationFrom": "YPR",
  "stationTo": "CAN",
  "trainOwner": "0",
  "trainRunsOnMon": "Y",
  "trainRunsOnTue": "Y",
  "trainRunsOnWed": "Y",
  "trainRunsOnThu": "Y",
  "trainRunsOnFri": "Y",
  "trainRunsOnSat": "Y",
  "trainRunsOnSun": "Y",
  "timeStamp": "2025-08-07T20:27:45.512",
  "duration": "0",
  "stationList": [
    { "stationCode": "YPR", "stationName": "YESVANTPUR JN", "arrivalTime": "--", "departureTime": "20:00", "routeNumber": "1", "haltTime": "--", "distance": "0", "dayCount": "1", "stnSerialNumber": "1", "boardingDisabled": "false" },
    { "stationCode": "BAND", "stationName": "BANASWADI", "arrivalTime": "20:23", "departureTime": "20:25", "routeNumber": "1", "haltTime": "02:00", "distance": "15", "dayCount": "1", "stnSerialNumber": "2", "boardingDisabled": "false" },
    { "stationCode": "CRLM", "stationName": "CARMELARAM", "arrivalTime": "20:41", "departureTime": "20:42", "routeNumber": "1", "haltTime": "01:00", "distance": "32", "dayCount": "1", "stnSerialNumber": "3", "boardingDisabled": "false" },
    { "stationCode": "HSRA", "stationName": "HOSUR", "arrivalTime": "21:10", "departureTime": "21:12", "routeNumber": "1", "haltTime": "02:00", "distance": "67", "dayCount": "1", "stnSerialNumber": "4", "boardingDisabled": "false" },
    { "stationCode": "DPJ", "stationName": "DHARMAPURI", "arrivalTime": "22:41", "departureTime": "22:42", "routeNumber": "1", "haltTime": "01:00", "distance": "159", "dayCount": "1", "stnSerialNumber": "5", "boardingDisabled": "false" },
    { "stationCode": "SA", "stationName": "SALEM JN", "arrivalTime": "00:32", "departureTime": "00:35", "routeNumber": "1", "haltTime": "03:00", "distance": "225", "dayCount": "2", "stnSerialNumber": "6", "boardingDisabled": "false" },
    { "stationCode": "ED", "stationName": "ERODE JN", "arrivalTime": "01:30", "departureTime": "01:35", "routeNumber": "1", "haltTime": "05:00", "distance": "288", "dayCount": "2", "stnSerialNumber": "7", "boardingDisabled": "false" },
    { "stationCode": "TUP", "stationName": "TIRUPPUR", "arrivalTime": "02:18", "departureTime": "02:20", "routeNumber": "1", "haltTime": "02:00", "distance": "338", "dayCount": "2", "stnSerialNumber": "8", "boardingDisabled": "false" },
    { "stationCode": "CBE", "stationName": "COIMBATORE JN", "arrivalTime": "03:27", "departureTime": "03:30", "routeNumber": "1", "haltTime": "03:00", "distance": "388", "dayCount": "2", "stnSerialNumber": "10", "boardingDisabled": "false" },
    { "stationCode": "PGT", "stationName": "PALAKKAD JN", "arrivalTime": "04:50", "departureTime": "04:55", "routeNumber": "1", "haltTime": "05:00", "distance": "443", "dayCount": "2", "stnSerialNumber": "11", "boardingDisabled": "false" },
    { "stationCode": "SRR", "stationName": "SHORANUR JN", "arrivalTime": "05:55", "departureTime": "06:00", "routeNumber": "1", "haltTime": "05:00", "distance": "487", "dayCount": "2", "stnSerialNumber": "12", "boardingDisabled": "false" },
    { "stationCode": "KTU", "stationName": "KUTTIPPURAM", "arrivalTime": "06:29", "departureTime": "06:30", "routeNumber": "1", "haltTime": "01:00", "distance": "517", "dayCount": "2", "stnSerialNumber": "13", "boardingDisabled": "false" },
    { "stationCode": "TIR", "stationName": "TIRUR", "arrivalTime": "06:48", "departureTime": "06:50", "routeNumber": "1", "haltTime": "02:00", "distance": "532", "dayCount": "2", "stnSerialNumber": "14", "boardingDisabled": "false" },
    { "stationCode": "PGI", "stationName": "PARPANANGADI", "arrivalTime": "07:09", "departureTime": "07:10", "routeNumber": "1", "haltTime": "01:00", "distance": "548", "dayCount": "2", "stnSerialNumber": "15", "boardingDisabled": "false" },
    { "stationCode": "CLT", "stationName": "KOZHIKKODE", "arrivalTime": "07:37", "departureTime": "07:40", "routeNumber": "1", "haltTime": "03:00", "distance": "573", "dayCount": "2", "stnSerialNumber": "16", "boardingDisabled": "false" },
    { "stationCode": "QLD", "stationName": "QUILANDI", "arrivalTime": "07:59", "departureTime": "08:00", "routeNumber": "1", "haltTime": "01:00", "distance": "597", "dayCount": "2", "stnSerialNumber": "17", "boardingDisabled": "false" },
    { "stationCode": "BDJ", "stationName": "VADAKARA", "arrivalTime": "08:19", "departureTime": "08:20", "routeNumber": "1", "haltTime": "01:00", "distance": "619", "dayCount": "2", "stnSerialNumber": "18", "boardingDisabled": "false" },
    { "stationCode": "TLY", "stationName": "THALASSERY", "arrivalTime": "08:43", "departureTime": "08:45", "routeNumber": "1", "haltTime": "02:00", "distance": "641", "dayCount": "2", "stnSerialNumber": "19", "boardingDisabled": "false" },
    { "stationCode": "CAN", "stationName": "KANNUR", "arrivalTime": "09:45", "departureTime": "--", "routeNumber": "1", "haltTime": "--", "distance": "662", "dayCount": "2", "stnSerialNumber": "20", "boardingDisabled": "false" }
  ]
};

// --- Helper function to calculate duration between two times, considering day changes ---
const calculateDuration = (startTime, startDay, endTime, endDay) => {
    // Helper to convert HH:MM time string and day count to total minutes from day 1, 00:00
    const timeToMinutes = (timeStr, day) => {
        if (timeStr === '--' || !timeStr) return null;
        const [hours, minutes] = timeStr.split(':').map(Number);
        return (parseInt(day, 10) - 1) * 24 * 60 + hours * 60 + minutes;
    };

    const startMinutes = timeToMinutes(startTime, startDay);
    const endMinutes = timeToMinutes(endTime, endDay);

    if (startMinutes === null || endMinutes === null) return '--';

    const diffMinutes = endMinutes - startMinutes;
    if (diffMinutes < 0) return '--'; // Should not happen with correct day counts

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    return `${hours}h ${minutes}m`;
};

// --- Helper function to convert duration string "Xh Ym" to total minutes for sorting ---
const durationToMinutes = (durationStr) => {
    if (durationStr === '--' || !durationStr) return -1;
    const hoursMatch = durationStr.match(/(\d+)h/);
    const minutesMatch = durationStr.match(/(\d+)m/);
    const hours = hoursMatch ? parseInt(hoursMatch[1], 10) : 0;
    const minutes = minutesMatch ? parseInt(minutesMatch[1], 10) : 0;
    return hours * 60 + minutes;
};

// --- Helper function to format time to AM/PM ---
const formatTimeAMPM = (timeStr) => {
    if (timeStr === '--' || !timeStr) return '--';
    const [hours, minutes] = timeStr.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12; // Convert 0 to 12
    return `${String(formattedHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`;
};

const formatDateTimeAMPM = (dateTimeStr) => {
    if (!dateTimeStr) return '--';
    try {
        const date = new Date(dateTimeStr);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    } catch (e) {
        return dateTimeStr; // Fallback to original string if format is unexpected
    }
};


// --- Main App Component ---
function App() {
  // State for the API input fields
  const [trainNo, setTrainNo] = useState('16527');
  const [stationCode, setStationCode] = useState('YPR');
  const [destinationStation, setDestinationStation] = useState('KTU');
  
  // State for the manual JSON input for the schedule, with the default value
  const [manualScheduleJson, setManualScheduleJson] = useState(JSON.stringify(defaultScheduleJson, null, 2));

  // State for API responses and loading status
  const [berthList, setBerthList] = useState([]);
  const [scheduleList, setScheduleList] = useState([]);
  const [chartInfo, setChartInfo] = useState(null);
  const [allJourneys, setAllJourneys] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [maxChanges, setMaxChanges] = useState(1);
  const [maxStops, setMaxStops] = useState(1);
  const [expandedPathKey, setExpandedPathKey] = useState(null);

  // --- Helper function to get the current date in YYYY-MM-DD format ---
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // --- API Fetch Functions ---
  const fetchTrainComposition = async (trainNumber, journeyDate, boardingStn) => {
    const url = 'https://www.irctc.co.in/online-charts/api/trainComposition';
    const headers = { "Content-Type": "application/json" };
    const body = {
        trainNo: trainNumber,
        jDate: journeyDate,
        boardingStation: boardingStn
    };
    const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    return response.json();
  };

  const fetchVacantBerths = async (trainNumber, boardingStn, journeyDate, remoteStn, sourceStn) => {
    const url = 'https://www.irctc.co.in/online-charts/api/vacantBerth';
    const headers = { "Content-Type": "application/json" };
    const body = {
      trainNo: trainNumber,
      boardingStation: boardingStn,
      remoteStation: remoteStn,
      trainSourceStation: sourceStn,
      jDate: journeyDate,
      cls: "SL",
      chartType: 1
    };
    const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    return response.json();
  };
  
  // --- Sorting Logic ---
  const sortedBerths = useMemo(() => {
    let sortableItems = [...berthList];
    if (sortConfig.key !== null) {
        sortableItems.sort((a, b) => {
            let aValue = a[sortConfig.key];
            let bValue = b[sortConfig.key];

            if (sortConfig.key === 'travelDuration') {
                aValue = durationToMinutes(a.travelDuration);
                bValue = durationToMinutes(b.travelDuration);
            }

            if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
            return 0;
        });
    }
    return sortableItems;
  }, [berthList, sortConfig]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
        direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // --- Pathfinding logic to find all possible journeys ---
  const findPossibleJourneys = (startStation, endStation, availableBerths) => {
    const findPathsRecursive = (currentStation, currentPath) => {
      if (currentStation === endStation) {
        return [currentPath];
      }

      const nextSteps = availableBerths.filter(berth => berth.from === currentStation);
      let allPaths = [];

      for (const nextBerth of nextSteps) {
        if (currentPath.find(p => p.berthNumber === nextBerth.berthNumber && p.coachName === nextBerth.coachName)) continue; // Avoid using the same berth twice
        const paths = findPathsRecursive(nextBerth.to, [...currentPath, nextBerth]);
        allPaths.push(...paths);
      }
      return allPaths;
    };
    return findPathsRecursive(startStation, []);
  };

  // --- Filter and Group journeys based on the slider for rendering ---
  const groupedAndFilteredJourneys = useMemo(() => {
    const filtered = allJourneys.filter(journey => journey.length <= maxChanges);

    const grouped = filtered.reduce((acc, journey) => {
      // Create a key for the path, e.g., "YPR→SA→KTU"
      const pathKey = journey[0].from + '→' + journey.map(b => b.to).join('→');
      
      if (!acc[pathKey]) {
        acc[pathKey] = [];
      }
      acc[pathKey].push(journey);
      return acc;
    }, {});

    return grouped;
  }, [allJourneys, maxChanges]);


  // --- Event Handler for Form Submission ---
  const handleSubmit = async (event) => {
    event.preventDefault();
    
    // Reset states
    setError(null);
    setBerthList([]);
    setScheduleList([]);
    setChartInfo(null);
    setAllJourneys([]);
    setExpandedPathKey(null);
    setMaxStops(1);
    setMaxChanges(1);
    let currentErrors = [];
    let processedSchedule = [];

    // --- Step 1: Immediately process and display the manual schedule JSON ---
    if (manualScheduleJson.trim()) {
        try {
            const parsed = JSON.parse(manualScheduleJson);
            if (parsed.stationList) {
                processedSchedule = parsed.stationList.map((stn, index, arr) => {
                    if (index === 0) return { ...stn, travelDuration: '--' };
                    const prevStn = arr[index - 1];
                    const duration = calculateDuration(prevStn.departureTime, prevStn.dayCount, stn.arrivalTime, stn.dayCount);
                    return { ...stn, travelDuration: duration };
                });
                setScheduleList(processedSchedule);

                const boardingInfo = processedSchedule.find(s => s.stationCode === stationCode);
                const destinationInfo = processedSchedule.find(s => s.stationCode === destinationStation);
                if (boardingInfo && destinationInfo) {
                    const max = parseInt(destinationInfo.stnSerialNumber) - parseInt(boardingInfo.stnSerialNumber);
                    setMaxStops(max > 1 ? max : 1);
                    setMaxChanges(max > 1 ? max : 1);
                }

            } else {
                currentErrors.push("Manual schedule JSON does not contain 'stationList'.");
            }
        } catch (e) { 
            currentErrors.push(`Invalid Schedule JSON: ${e.message}`); 
        }
    } else {
        currentErrors.push("Schedule JSON cannot be empty.");
    }
    
    if (currentErrors.length > 0) {
        setError(currentErrors.join('\n'));
        return;
    }

    // --- Step 2: Fetch berth data in the background ---
    setIsLoading(true);
    try {
        const journeyDate = getCurrentDate();
        const compositionResponse = await fetchTrainComposition(trainNo, journeyDate, stationCode);

        if (compositionResponse.error || !compositionResponse.remote || !compositionResponse.from) {
             setError(prev => (prev ? prev + '\n' : '') + `Could not get train composition: ${compositionResponse.error || 'Missing data'}`);
             setIsLoading(false);
             return;
        }
        
        setChartInfo({
            chartOneDate: compositionResponse.chartOneDate,
            chartTwoDate: compositionResponse.chartTwoDate,
            remoteStationName: compositionResponse.remote // Corrected key
        });
        
        const berthResponse = await fetchVacantBerths(trainNo, stationCode, journeyDate, compositionResponse.remote, compositionResponse.from);

        if (berthResponse.error) {
            setError(prev => prev ? `${prev}\nBerths: ${berthResponse.error}` : `Berths: ${berthResponse.error}`);
        } else if (berthResponse.vbd) {
            const destinationInfo = processedSchedule.find(s => s.stationCode === destinationStation);
            const boardingInfo = processedSchedule.find(s => s.stationCode === stationCode);

            if (!destinationInfo || !boardingInfo) {
                setError(prev => (prev ? prev + '\n' : '') + `Boarding or Destination station not in schedule. Cannot process berths.`);
                setBerthList([]);
            } else {
                const destinationSerialNumber = parseInt(destinationInfo.stnSerialNumber, 10);
                const boardingSerialNumber = parseInt(boardingInfo.stnSerialNumber, 10);

                const finalBerths = berthResponse.vbd.map(berth => {
                    let manipulatedBerth = { ...berth };
                    const fromStationInfo = processedSchedule.find(s => s.stationCode === manipulatedBerth.from);
                    const toStationInfo = processedSchedule.find(s => s.stationCode === manipulatedBerth.to);
                    if (!fromStationInfo || !toStationInfo) return null;
                    if (parseInt(fromStationInfo.stnSerialNumber, 10) < boardingSerialNumber) manipulatedBerth.from = stationCode;
                    if (parseInt(toStationInfo.stnSerialNumber, 10) > destinationSerialNumber) manipulatedBerth.to = destinationStation;
                    return manipulatedBerth;
                }).filter(berth => {
                    if (!berth) return false;
                    const fromStationInfo = processedSchedule.find(s => s.stationCode === berth.from);
                    const toStationInfo = processedSchedule.find(s => s.stationCode === berth.to);
                    if (!fromStationInfo || !toStationInfo) return false;
                    const fromSerialNumber = parseInt(fromStationInfo.stnSerialNumber, 10);
                    const toSerialNumber = parseInt(toStationInfo.stnSerialNumber, 10);
                    return fromSerialNumber < toSerialNumber && fromSerialNumber < destinationSerialNumber && toSerialNumber > boardingSerialNumber;
                }).map(berth => {
                    const fromStation = processedSchedule.find(s => s.stationCode === berth.from);
                    const toStation = processedSchedule.find(s => s.stationCode === berth.to);
                    const duration = calculateDuration(fromStation.departureTime, fromStation.dayCount, toStation.arrivalTime, toStation.dayCount);
                    return { ...berth, travelDuration: duration };
                });

                setBerthList(finalBerths);
                
                const possibleJourneys = findPossibleJourneys(stationCode, destinationStation, finalBerths);
                setAllJourneys(possibleJourneys);
            }
        }

    } catch (err) {
        setError(prev => prev ? `${prev}\nBerth Fetch Failed: ${err.message}` : `Berth Fetch Failed: Check console. ${err.message}`);
    } finally {
        setIsLoading(false);
    }
  };

  const SortButton = ({ sortKey, children }) => {
    const isActive = sortConfig.key === sortKey;
    const directionIcon = sortConfig.direction === 'ascending' ? '▲' : '▼';
    return (
        <button 
            onClick={() => requestSort(sortKey)} 
            className={`px-3 py-1 text-xs rounded-md transition-colors ${isActive ? 'bg-orange-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}
        >
            {children} {isActive && <span className="ml-1">{directionIcon}</span>}
        </button>
    );
  };
  
  const handlePathToggle = (pathKey) => {
    setExpandedPathKey(prevKey => (prevKey === pathKey ? null : pathKey));
  };

  return (
    <div className="bg-gray-900 min-h-screen flex items-start justify-center font-sans text-white p-4 pt-10">
      <div className="w-full max-w-4xl mx-auto">
        
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-teal-500">
            Train Journey Planner
          </h1>
          <p className="text-gray-400 mt-2">Find vacant berths and construct possible journeys.</p>
        </header>

        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
          <form onSubmit={handleSubmit}>
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <label htmlFor="train-no" className="block mb-2 text-sm font-medium text-gray-300">Train Number</label>
                <input type="text" id="train-no" value={trainNo} onChange={(e) => setTrainNo(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="For Berth API" />
              </div>
              <div>
                <label htmlFor="station-code" className="block mb-2 text-sm font-medium text-gray-300">Boarding Station</label>
                <input type="text" id="station-code" value={stationCode} onChange={(e) => setStationCode(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="For Berth API" />
              </div>
               <div>
                <label htmlFor="dest-station" className="block mb-2 text-sm font-medium text-gray-300">Destination</label>
                <input type="text" id="dest-station" value={destinationStation} onChange={(e) => setDestinationStation(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Filter Berths" />
              </div>
              <div className="md:col-span-3">
                 <label htmlFor="manual-schedule-json" className="block mb-2 text-sm font-medium text-gray-300">Schedule JSON</label>
                 <textarea id="manual-schedule-json" rows="5" value={manualScheduleJson} onChange={(e) => setManualScheduleJson(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono text-xs" placeholder='Paste Schedule JSON here...'></textarea>
              </div>
            </div>
            
            <button type="submit" disabled={isLoading} className="w-full mt-6 bg-gradient-to-r from-orange-600 to-teal-600 hover:from-orange-700 hover:to-teal-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed">
              {isLoading ? 'Finding Berths...' : 'Find Journeys'}
            </button>
          </form>
        </div>

        <div className="mt-10 space-y-8">
          {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center whitespace-pre-line"><p><strong>Error:</strong> {error}</p></div>}
          
          {chartInfo && !isLoading && (
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 text-sm">
                <p className="text-gray-300 text-center mb-4">
                    <span className="font-semibold text-teal-400">Remote Station:</span> {chartInfo.remoteStationName}
                </p>
                <div className="flex justify-center gap-4 text-xs text-gray-400">
                    <div className="bg-gray-700 p-3 rounded-lg text-center">
                        <p className="font-semibold mb-1">Chart 1 Prepared</p>
                        <p className="text-white">{formatDateTimeAMPM(chartInfo.chartOneDate)}</p>
                    </div>
                    {chartInfo.chartTwoDate && 
                        <div className="bg-gray-700 p-3 rounded-lg text-center">
                            <p className="font-semibold mb-1">Chart 2 Prepared</p>
                            <p className="text-white">{formatDateTimeAMPM(chartInfo.chartTwoDate)}</p>
                        </div>
                    }
                </div>
            </div>
          )}

          {scheduleList.length > 0 && 
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
              <h2 className="text-2xl font-semibold mb-4 text-teal-300">Train Schedule</h2>
              <ul className="space-y-3 max-h-96 overflow-y-auto">{scheduleList.map((stn) => (<li key={stn.stnSerialNumber} className="bg-gray-700 p-4 rounded-lg grid grid-cols-2 md:grid-cols-4 gap-4 items-center text-sm"><span className="font-medium text-white col-span-2 md:col-span-1">{stn.stationCode} - {stn.stationName}</span><span className="text-gray-300">Arrival: {formatTimeAMPM(stn.arrivalTime)}</span><span className="text-gray-300">Departure: {formatTimeAMPM(stn.departureTime)}</span><span className="text-teal-400 text-right">Travel: {stn.travelDuration}</span></li>))}</ul>
            </div>
          }

          {isLoading && <div className="text-center text-gray-400">Fetching vacant berths...</div>}
          {berthList.length > 0 && 
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-y-2">
                <h2 className="text-2xl font-semibold text-orange-300">Available Berths ({sortedBerths.length})</h2>
                <div className="flex items-center gap-2 flex-wrap"><span className="text-xs text-gray-400">Sort by:</span><SortButton sortKey="coachName">Coach</SortButton><SortButton sortKey="berthCode">Type</SortButton><SortButton sortKey="from">From</SortButton><SortButton sortKey="to">To</SortButton><SortButton sortKey="travelDuration">Duration</SortButton></div>
              </div>
              <ul className="space-y-3 max-h-96 overflow-y-auto">{sortedBerths.map((item, index) => (<li key={index} className="bg-gray-700 p-4 rounded-lg grid grid-cols-2 md:grid-cols-4 gap-4 items-center text-sm"><span className="font-medium text-white">Coach: {item.coachName}</span><span className="text-gray-300 text-center">Berth: {item.berthNumber} ({item.berthCode})</span><span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-full justify-self-center">{item.from} → {item.to}</span><span className="text-orange-400 text-right">Duration: {item.travelDuration}</span></li>))}</ul>
            </div>
          }

          {allJourneys.length > 0 && 
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-y-2">
                <h2 className="text-2xl font-semibold text-green-400">Possible Journeys ({Object.keys(groupedAndFilteredJourneys).length} paths)</h2>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <label htmlFor="max-changes-slider" className="text-sm text-gray-400 whitespace-nowrap">Max Changes:</label>
                    <input id="max-changes-slider" type="range" min="1" max={maxStops} value={maxChanges} onChange={(e) => setMaxChanges(Number(e.target.value))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"/>
                    <span className="text-sm font-semibold text-white w-6 text-center">{maxChanges}</span>
                </div>
              </div>
              <ul className="space-y-2 max-h-96 overflow-y-auto">
                {Object.entries(groupedAndFilteredJourneys).map(([pathKey, journeyGroup], groupIndex) => {
                    const isExpanded = expandedPathKey === pathKey;
                    const journeyExample = journeyGroup[0];
                    return (
                    <li key={groupIndex} className="bg-gray-700 rounded-lg">
                        <button onClick={() => handlePathToggle(pathKey)} className="w-full p-4 flex justify-between items-center text-left">
                            <div>
                                <p className="text-sm font-semibold">Path Option {groupIndex + 1}</p>
                                <div className="flex flex-wrap items-center gap-x-2 mt-2 text-xs">
                                    <span className="font-semibold bg-gray-600 px-2 py-1 rounded-md">{journeyExample[0].from}</span>
                                    {journeyExample.map((berth, index) => (
                                        <React.Fragment key={index}>
                                            <div className="flex flex-col items-center">
                                                <span className="text-green-300 text-[10px]">{berth.travelDuration}</span>
                                                <span className="text-white font-bold text-sm">→</span>
                                            </div>
                                            <span className="font-semibold bg-gray-600 px-2 py-1 rounded-md">{berth.to}</span>
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center">
                                <p className="text-xs text-gray-400 mr-3">{journeyGroup.length} combination(s)</p>
                                <span className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>▶</span>
                            </div>
                        </button>
                        {isExpanded && (
                            <div className="px-4 pb-4">
                                <ul className="space-y-1 pl-4 border-l-2 border-gray-600">
                                    {journeyGroup.map((journey, journeyIndex) => (
                                        <li key={journeyIndex} className="flex flex-wrap items-center gap-2 text-xs">
                                            <span className="text-gray-400">{journeyIndex + 1}.</span>
                                            {journey.map((berth, berthIndex) => (
                                            <React.Fragment key={berthIndex}>
                                                <span className="text-gray-300">
                                                {berth.coachName}-{berth.berthNumber}
                                                </span>
                                                {berthIndex < journey.length - 1 && <span className="text-green-400 font-bold">→</span>}
                                            </React.Fragment>
                                            ))}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </li>
                )})}
              </ul>
            </div>
          }
        </div>
      </div>
    </div>
  );
}

export default App;
