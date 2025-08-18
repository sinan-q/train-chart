import React, { useState, useMemo, useEffect } from 'react';

// --- Helper function to calculate duration between two times, considering day changes ---
const calculateDuration = (startTime, startDay, endTime, endDay) => {
    const timeToMinutes = (timeStr, day) => {
        if (timeStr === '--' || !timeStr) return null;
        
        // Sanitize input to handle both string/number and different separators (':' or '.')
        const sanitizedTimeStr = String(timeStr).replace('.', ':');
        let [hoursStr, minutesStr] = sanitizedTimeStr.split(':');
        
        let hours = Math.floor(parseFloat(hoursStr));
        let minutes = Math.round(parseFloat(minutesStr));

        if (isNaN(minutes)) {
            minutes = 0;
        }
        if (isNaN(hours)) {
            return null;
        }
    
        return (parseInt(day, 10) - 1) * 24 * 60 + hours * 60 + minutes;
    };
    const startMinutes = timeToMinutes(startTime, startDay);
    const endMinutes = timeToMinutes(endTime, endDay);
    if (startMinutes === null || endMinutes === null) return '--';
    const diffMinutes = endMinutes - startMinutes;
    if (diffMinutes < 0) return '--';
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

    // Sanitize input to handle both string/number and different separators (':' or '.')
    const sanitizedTimeStr = String(timeStr).replace('.', ':');
    
    let [hoursStr, minutesStr] = sanitizedTimeStr.split(':');
    
    // Use parseFloat and then floor/round to handle potential float values correctly
    let hours = Math.floor(parseFloat(hoursStr));
    let minutes = Math.round(parseFloat(minutesStr));

    // If minutes are not a number after parsing (e.g., input was just "20"), default to 0
    if (isNaN(minutes)) {
        minutes = 0;
    }

    if (isNaN(hours)) {
        return '--'; // Return '--' if hours parsing fails
    }
    
    const ampm = hours >= 12 ? 'PM' : 'AM';
    let formattedHours = hours % 12;
    if (formattedHours === 0) {
        formattedHours = 12; // For 12 PM (noon) and 12 AM (midnight)
    }
    
    return `${String(formattedHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`;
};


const formatDateTimeAMPM = (dateTimeStr) => {
    if (!dateTimeStr) return '--';
    try {
        const date = new Date(dateTimeStr);
        return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
    } catch (e) {
        return dateTimeStr;
    }
};

// --- Helper to get today's date in YYYY-MM-DD format ---
const getTodaysDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};


// --- Main App Component ---
function App() {
  // State for the API input fields
  const [trainNo, setTrainNo] = useState('16527');
  const [stationCode, setStationCode] = useState('YPR');
  const [destinationStation, setDestinationStation] = useState('KTU');
  const [journeyDate, setJourneyDate] = useState(getTodaysDateString());

  // State for API responses and loading status
  const [berthList, setBerthList] = useState([]);
  const [scheduleList, setScheduleList] = useState([]);
  const [chartInfo, setChartInfo] = useState(null);
  const [allJourneys, setAllJourneys] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isScheduleLoading, setIsScheduleLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [maxChanges, setMaxChanges] = useState(1);
  const [maxStops, setMaxStops] = useState(1);
  const [expandedPathKey, setExpandedPathKey] = useState(null);
  const [isGrouped, setIsGrouped] = useState(false);
  const [expandedBerthGroup, setExpandedBerthGroup] = useState(null);

  // State for autocomplete features
  const [allTrains, setAllTrains] = useState([]);
  const [trainSuggestions, setTrainSuggestions] = useState([]);
  const [showTrainSuggestions, setShowTrainSuggestions] = useState(false);
  const [stationSuggestions, setStationSuggestions] = useState([]);
  const [showStationSuggestions, setShowStationSuggestions] = useState(null); // 'boarding' or 'destination'

  // --- API Fetch Functions with Timeout ---
  const fetchWithTimeout = (url, options, timeout = 10000, isText = false) => {
    const controller = new AbortController();
    const signal = controller.signal;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    return fetch(url, { ...options, signal })
        .then(response => {
            clearTimeout(timeoutId);
            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
            return isText ? response.text() : response.json();
        })
        .catch(err => {
            clearTimeout(timeoutId);
            if (err.name === 'AbortError') {
                throw new Error('API request timed out.');
            }
            throw err;
        });
  };

  // --- Fetch all trains on initial load ---
  useEffect(() => {
    const fetchAllTrainsList = async () => {
        try {
            const url = "https://www.irctc.co.in/eticketing/trainList";
            const responseText = await fetchWithTimeout(url, { method: 'GET' }, 15000, true);
            if (responseText) {
                const parsedTrains = responseText.split(',')
                    .map(item => {
                        const cleanItem = item.replace(/"/g, '').trim();
                        const parts = cleanItem.split(' - ');
                        if (parts.length === 2) {
                            return { trainNo: parts[0].trim(), trainName: parts[1].trim() };
                        }
                        return null;
                    })
                    .filter(Boolean); // Filter out any null entries
                setAllTrains(parsedTrains);
            }
        } catch (e) {
            console.error("Failed to fetch initial train list:", e);
        }
    };
    fetchAllTrainsList();
  }, []);

  const fetchTrainScheduleFromErail = async (trainNumber) => {
    const trainDetailsUrl = `https://erail.in/rail/getTrains.aspx?TrainNo=${trainNumber}&DataSource=0&Language=0&Cache=true`;
    const responseText = await fetchWithTimeout(trainDetailsUrl, {}, 5000, true);
    const parts = responseText.split("~~~~~~~~");
    if (parts[0].includes("Train not found") || parts[0].includes("Please try again")) {
        throw new Error(parts[0].replaceAll("~", ""));
    }
    const detailsPart = parts[1].split("~").filter(el => el !== "");
    const trainId = detailsPart[12];
    if (!trainId) throw new Error("Could not parse train_id from erail.in response.");
    const routeUrl = `https://erail.in/data.aspx?Action=TRAINROUTE&Password=2012&Data1=${trainId}&Data2=0&Cache=true`;
    const routeResponseText = await fetchWithTimeout(routeUrl, {}, 5000, true);
    const stationsData = routeResponseText.split("~^");
    const stationList = stationsData.map((stationStr, index) => {
        const parts = stationStr.split("~").filter(Boolean);
        if (parts.length < 8) return null;
        return {
            stnSerialNumber: (index + 1).toString(),
            stationCode: parts[1],
            stationName: parts[2],
            arrivalTime: parts[3],
            departureTime: parts[4],
            distance: parts[6],
            dayCount: parts[7],
        };
    }).filter(Boolean);
    return { stationList };
  };

  const fetchTrainComposition = (trainNumber, jDate, boardingStn) => {
    const url = 'https://www.irctc.co.in/online-charts/api/trainComposition';
    const options = { method: 'POST', headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trainNo: trainNumber, jDate, boardingStation: boardingStn }) };
    return fetchWithTimeout(url, options);
  };

  const fetchVacantBerths = (trainNumber, boardingStn, jDate, remoteStn, sourceStn) => {
    const url = 'https://www.irctc.co.in/online-charts/api/vacantBerth';
    const options = { method: 'POST', headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trainNo: trainNumber, boardingStation: boardingStn, remoteStation: remoteStn, trainSourceStation: sourceStn, jDate, cls: "SL", chartType: 1 }) };
    return fetchWithTimeout(url, options);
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
      if (currentStation === endStation) return [currentPath];
      const nextSteps = availableBerths.filter(berth => berth.from === currentStation);
      let allPaths = [];
      for (const nextBerth of nextSteps) {
        if (currentPath.find(p => p.berthNumber === nextBerth.berthNumber && p.coachName === nextBerth.coachName)) continue;
        const paths = findPathsRecursive(nextBerth.to, [...currentPath, nextBerth]);
        allPaths.push(...paths);
      }
      return allPaths;
    };
    return findPathsRecursive(startStation, []);
  };

  // --- Filter and Group journeys based on the slider for rendering ---
  const { groupedAndFilteredJourneys, journeyTitle } = useMemo(() => {
    const filtered = allJourneys.filter(journey => journey.length <= maxChanges);
    const title = `Possible Journeys (${filtered.length} complete paths)`;

    const grouped = filtered.reduce((acc, journey) => {
      const pathKey = journey[0].from + '→' + journey.map(b => b.to).join('→');
      if (!acc[pathKey]) acc[pathKey] = [];
      acc[pathKey].push(journey);
      return acc;
    }, {});

    const sortedEntries = Object.entries(grouped).sort(([, groupA], [, groupB]) => {
        return groupA[0].length - groupB[0].length;
    });

    return { groupedAndFilteredJourneys: Object.fromEntries(sortedEntries), journeyTitle: title };
  }, [allJourneys, maxChanges]);

  // --- Grouping logic for available berths ---
  const groupedBerths = useMemo(() => {
    return sortedBerths.reduce((acc, berth) => {
        const key = `${berth.from} → ${berth.to}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(berth);
        return acc;
    }, {});
  }, [sortedBerths]);


  // --- Event Handler for Form Submission ---
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null); setBerthList([]); setChartInfo(null); setAllJourneys([]); setExpandedPathKey(null);
    setIsLoading(true);
    
    try {
        if (scheduleList.length === 0) {
            throw new Error("Please select a valid train to load its schedule first.");
        }

        const compositionResponse = await fetchTrainComposition(trainNo, journeyDate, stationCode);
        if (compositionResponse.error || !compositionResponse.remote || !compositionResponse.from) {
             throw new Error(`Could not get train composition: ${compositionResponse.error || 'Missing data'}`);
        }
        setChartInfo({ chartOneDate: compositionResponse.chartOneDate, chartTwoDate: compositionResponse.chartTwoDate, remoteStationName: compositionResponse.remote });
        
        const berthResponse = await fetchVacantBerths(trainNo, stationCode, journeyDate, compositionResponse.remote, compositionResponse.from);
        if (berthResponse.error) {
            setError(prev => prev ? `${prev}\nBerths: ${berthResponse.error}` : `Berths: ${berthResponse.error}`);
        } else if (berthResponse.vbd) {
            const destinationInfo = scheduleList.find(s => s.stationCode === destinationStation);
            const boardingInfo = scheduleList.find(s => s.stationCode === stationCode);
            if (!destinationInfo || !boardingInfo) {
                setError(prev => (prev ? prev + '\n' : '') + `Boarding or Destination station not in schedule. Cannot process berths.`); setBerthList([]);
            } else {
                const destinationSerialNumber = parseInt(destinationInfo.stnSerialNumber, 10);
                const boardingSerialNumber = parseInt(boardingInfo.stnSerialNumber, 10);
                const finalBerths = berthResponse.vbd.map(berth => {
                    let manipulatedBerth = { ...berth };
                    const fromStationInfo = scheduleList.find(s => s.stationCode === manipulatedBerth.from);
                    const toStationInfo = scheduleList.find(s => s.stationCode === manipulatedBerth.to);
                    if (!fromStationInfo || !toStationInfo) return null;
                    if (parseInt(fromStationInfo.stnSerialNumber, 10) < boardingSerialNumber) manipulatedBerth.from = stationCode;
                    if (parseInt(toStationInfo.stnSerialNumber, 10) > destinationSerialNumber) manipulatedBerth.to = destinationStation;
                    return manipulatedBerth;
                }).filter(berth => {
                    if (!berth) return false;
                    const fromStationInfo = scheduleList.find(s => s.stationCode === berth.from);
                    const toStationInfo = scheduleList.find(s => s.stationCode === berth.to);
                    if (!fromStationInfo || !toStationInfo) return false;
                    const fromSerialNumber = parseInt(fromStationInfo.stnSerialNumber, 10);
                    const toSerialNumber = parseInt(toStationInfo.stnSerialNumber, 10);
                    return fromSerialNumber < toSerialNumber && fromSerialNumber < destinationSerialNumber && toSerialNumber > boardingSerialNumber;
                }).map(berth => {
                    const fromStation = scheduleList.find(s => s.stationCode === berth.from);
                    const toStation = scheduleList.find(s => s.stationCode === berth.to);
                    const duration = calculateDuration(fromStation.departureTime, fromStation.dayCount, toStation.arrivalTime, toStation.dayCount);
                    return { ...berth, travelDuration: duration };
                });
                setBerthList(finalBerths);
                setAllJourneys(findPossibleJourneys(stationCode, destinationStation, finalBerths));
            }
        }
    } catch (err) {
        setError(err.message);
    } finally {
        setIsLoading(false);
    }
  };

  const handleTrainInputChange = (e) => {
    const value = e.target.value;
    setTrainNo(value);
    if (value) {
      const filtered = allTrains.filter(train => train.trainNo.startsWith(value) || train.trainName.toLowerCase().includes(value.toLowerCase())).slice(0, 10);
      setTrainSuggestions(filtered);
      setShowTrainSuggestions(true);
    } else {
      setShowTrainSuggestions(false);
    }
  };

  const handleSuggestionClick = async (train) => {
    setTrainNo(train.trainNo);
    setShowTrainSuggestions(false);
    setIsScheduleLoading(true);
    setError(null); setScheduleList([]); setBerthList([]); setAllJourneys([]);
    try {
        const scheduleData = await fetchTrainScheduleFromErail(train.trainNo);
        if (scheduleData.stationList && scheduleData.stationList.length > 0) {
            const processedSchedule = scheduleData.stationList.map((stn, index, arr) => {
                if (index === 0) return { ...stn, travelDuration: '--' };
                const prevStn = arr[index - 1];
                const duration = calculateDuration(prevStn.departureTime, prevStn.dayCount, stn.arrivalTime, stn.dayCount);
                return { ...stn, travelDuration: duration };
            });
            setScheduleList(processedSchedule);
            setStationCode(processedSchedule[0].stationCode);
            setDestinationStation(processedSchedule[processedSchedule.length - 1].stationCode);
            
            const boardingInfo = processedSchedule[0];
            const destinationInfo = processedSchedule[processedSchedule.length - 1];
            if (boardingInfo && destinationInfo) {
                const max = parseInt(destinationInfo.stnSerialNumber) - parseInt(boardingInfo.stnSerialNumber);
                setMaxStops(max > 1 ? max : 1); 
                setMaxChanges(1); // Reset slider to 1 on new schedule
            }

        } else {
            throw new Error("No schedule found for this train.");
        }
    } catch (err) {
        setError(err.message);
    } finally {
        setIsScheduleLoading(false);
    }
  };
  
  const handleStationInputChange = (e, type) => {
    const value = e.target.value;
    if (type === 'boarding') setStationCode(value);
    else setDestinationStation(value);

    if (value && scheduleList.length > 0) {
        const filtered = scheduleList.filter(stn => stn.stationCode.toLowerCase().startsWith(value.toLowerCase()) || stn.stationName.toLowerCase().includes(value.toLowerCase())).slice(0, 10);
        setStationSuggestions(filtered);
        setShowStationSuggestions(type);
    } else {
        setShowStationSuggestions(null);
    }
  };

  const handleStationSuggestionClick = (station, type) => {
    if (type === 'boarding') setStationCode(station.stationCode);
    else setDestinationStation(station.stationCode);
    setShowStationSuggestions(null);
  };

  const SortButton = ({ sortKey, children }) => {
    const isActive = sortConfig.key === sortKey;
    const directionIcon = sortConfig.direction === 'ascending' ? '▲' : '▼';
    return (
        <button onClick={() => requestSort(sortKey)} className={`px-3 py-1 text-xs rounded-md transition-colors ${isActive ? 'bg-orange-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>
            {children} {isActive && <span className="ml-1">{directionIcon}</span>}
        </button>
    );
  };
  
  const handlePathToggle = (pathKey) => {
    setExpandedPathKey(prevKey => (prevKey === pathKey ? null : pathKey));
  };

  const handleBerthGroupToggle = (groupKey) => {
    setExpandedBerthGroup(prevKey => (prevKey === groupKey ? null : groupKey));
  };

  return (
    <div className="bg-gray-900 min-h-screen flex items-start justify-center font-sans text-white p-4 pt-10">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-teal-500">Train Journey Planner</h1>
          <p className="text-gray-400 mt-2">Find vacant berths and construct possible journeys.</p>
        </header>

        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
          <form onSubmit={handleSubmit}>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="relative" onBlur={() => setTimeout(() => setShowTrainSuggestions(false), 150) }>
                <label htmlFor="train-no" className="block mb-2 text-sm font-medium text-gray-300">Train Number</label>
                <input type="text" id="train-no" value={trainNo} onChange={handleTrainInputChange} onFocus={handleTrainInputChange} autoComplete="off" className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                {showTrainSuggestions && trainSuggestions.length > 0 && (
                    <ul className="absolute z-30 w-full mt-1 bg-gray-600 border border-gray-500 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {trainSuggestions.map(train => (<li key={train.trainNo} onMouseDown={() => handleSuggestionClick(train)} className="px-4 py-2 text-sm text-white cursor-pointer hover:bg-gray-500">{train.trainNo} - {train.trainName}</li>))}
                    </ul>
                )}
              </div>
              <div>
                <label htmlFor="journey-date" className="block mb-2 text-sm font-medium text-gray-300">Date</label>
                <input type="date" id="journey-date" value={journeyDate} onChange={(e) => setJourneyDate(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"/>
              </div>
              <div className="relative" onBlur={() => setTimeout(() => setShowStationSuggestions(null), 150) }>
                <label htmlFor="station-code" className="block mb-2 text-sm font-medium text-gray-300">Boarding Station</label>
                <input type="text" id="station-code" value={stationCode} onChange={(e) => handleStationInputChange(e, 'boarding')} onFocus={(e) => handleStationInputChange(e, 'boarding')} autoComplete="off" className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                {showStationSuggestions === 'boarding' && stationSuggestions.length > 0 && (
                    <ul className="absolute z-20 w-full mt-1 bg-gray-600 border border-gray-500 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {stationSuggestions.map(stn => (<li key={stn.stationCode} onMouseDown={() => handleStationSuggestionClick(stn, 'boarding')} className="px-4 py-2 text-sm text-white cursor-pointer hover:bg-gray-500">{stn.stationCode} - {stn.stationName}</li>))}
                    </ul>
                )}
              </div>
               <div className="relative" onBlur={() => setTimeout(() => setShowStationSuggestions(null), 150) }>
                <label htmlFor="dest-station" className="block mb-2 text-sm font-medium text-gray-300">Destination</label>
                <input type="text" id="dest-station" value={destinationStation} onChange={(e) => handleStationInputChange(e, 'destination')} onFocus={(e) => handleStationInputChange(e, 'destination')} autoComplete="off" className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"/>
                {showStationSuggestions === 'destination' && stationSuggestions.length > 0 && (
                    <ul className="absolute z-20 w-full mt-1 bg-gray-600 border border-gray-500 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {stationSuggestions.map(stn => (<li key={stn.stationCode} onMouseDown={() => handleStationSuggestionClick(stn, 'destination')} className="px-4 py-2 text-sm text-white cursor-pointer hover:bg-gray-500">{stn.stationCode} - {stn.stationName}</li>))}
                    </ul>
                )}
              </div>
            </div>
            <button type="submit" disabled={isLoading || isScheduleLoading} className="w-full mt-6 bg-gradient-to-r from-orange-600 to-teal-600 hover:from-orange-700 hover:to-teal-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed">
              {isLoading ? 'Finding Berths...' : (isScheduleLoading ? 'Loading Schedule...' : 'Find Journeys')}
            </button>
          </form>
        </div>

        <div className="mt-10 space-y-8">
          {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center whitespace-pre-line"><p><strong>Error:</strong> {error}</p></div>}
          
          {chartInfo && !isLoading && (
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 text-sm">
                <p className="text-gray-300 text-center mb-4"><span className="font-semibold text-teal-400">Remote Station:</span> {chartInfo.remoteStationName}</p>
                <div className="flex justify-center gap-4 text-xs text-gray-400">
                    <div className="bg-gray-700 p-3 rounded-lg text-center"><p className="font-semibold mb-1">Chart 1 Prepared</p><p className="text-white">{formatDateTimeAMPM(chartInfo.chartOneDate)}</p></div>
                    {chartInfo.chartTwoDate && <div className="bg-gray-700 p-3 rounded-lg text-center"><p className="font-semibold mb-1">Chart 2 Prepared</p><p className="text-white">{formatDateTimeAMPM(chartInfo.chartTwoDate)}</p></div>}
                </div>
            </div>
          )}

          {isScheduleLoading && <div className="text-center text-gray-400">Fetching train schedule...</div>}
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
                <div className="flex items-center gap-2 flex-wrap">
                    <label className="flex items-center cursor-pointer text-xs text-gray-400">
                        <span className="mr-2">Group by Route:</span>
                        <div className="relative">
                            <input type="checkbox" checked={isGrouped} onChange={() => setIsGrouped(!isGrouped)} className="sr-only" />
                            <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isGrouped ? 'transform translate-x-full bg-orange-400' : ''}`}></div>
                        </div>
                    </label>
                    <span className="text-xs text-gray-400 mx-2">|</span>
                    <span className="text-xs text-gray-400">Sort by:</span><SortButton sortKey="coachName">Coach</SortButton><SortButton sortKey="berthCode">Type</SortButton><SortButton sortKey="from">From</SortButton><SortButton sortKey="to">To</SortButton><SortButton sortKey="travelDuration">Duration</SortButton>
                </div>
              </div>
              <ul className="space-y-3 max-h-96 overflow-y-auto">
                {isGrouped ? Object.entries(groupedBerths).map(([key, berths]) => {
                    const isExpanded = expandedBerthGroup === key;
                    return (
                        <li key={key} className="bg-gray-700 rounded-lg">
                            <button onClick={() => handleBerthGroupToggle(key)} className="w-full p-4 flex justify-between items-center text-left">
                                <span className="font-semibold text-sm">{key}</span>
                                <div className="flex items-center">
                                    <span className="text-xs text-gray-400 mr-3">{berths.length} berth(s)</span>
                                    <span className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>▶</span>
                                </div>
                            </button>
                            {isExpanded && <div className="px-4 pb-4 space-y-2 border-t border-gray-600 pt-3">{berths.map((item, index) => (<div key={index} className="grid grid-cols-3 gap-4 items-center text-xs"><span className="font-medium text-white">Coach: {item.coachName}</span><span className="text-gray-300 text-center">Berth: {item.berthNumber} ({item.berthCode})</span><span className="text-orange-400 text-right">Duration: {item.travelDuration}</span></div>))}</div>}
                        </li>
                    )
                }) : sortedBerths.map((item, index) => (<li key={index} className="bg-gray-700 p-4 rounded-lg grid grid-cols-2 md:grid-cols-4 gap-4 items-center text-sm"><span className="font-medium text-white">Coach: {item.coachName}</span><span className="text-gray-300 text-center">Berth: {item.berthNumber} ({item.berthCode})</span><span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-full justify-self-center">{item.from} → {item.to}</span><span className="text-orange-400 text-right">Duration: {item.travelDuration}</span></li>))}
              </ul>
            </div>
          }

          {allJourneys.length > 0 && 
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-y-2">
                <h2 className="text-2xl font-semibold text-green-400">{journeyTitle}</h2>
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
