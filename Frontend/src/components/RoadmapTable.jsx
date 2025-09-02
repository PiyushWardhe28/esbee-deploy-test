import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { debounce } from 'lodash';

const months = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

const weeks = ["W1", "W2", "W3", "W4"];

// Helper function to parse dates in mm/dd/yyyy format
const parseDate = (dateStr) => {
  if (!dateStr) return null;
  
  let date;
  
  // Handle mm/dd/yyyy format
  if (typeof dateStr === 'string' && dateStr.includes('/')) {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const month = parseInt(parts[0]) - 1; // Month is 0-indexed
      const day = parseInt(parts[1]);
      const year = parseInt(parts[2]);
      date = new Date(year, month, day);
    } else {
      date = new Date(dateStr);
    }
  } else {
    date = new Date(dateStr);
  }
  
  return isNaN(date.getTime()) ? null : date;
};

const getYearOptions = (selectedProject) => {
  if (!selectedProject || !selectedProject.startDate || !selectedProject.endDate) {
    return [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  }

  const startYear = new Date(selectedProject.startDate).getFullYear();
  const endYear = new Date(selectedProject.endDate).getFullYear();
  
  // Generate years from start year to end year + 2 years for flexibility
  const years = [];
  for (let year = startYear; year <= endYear + 2; year++) {
    years.push(year);
  }
  
  return years;
};

// Function to get all months and weeks for a date range
const getMonthsAndWeeksForRange = (startDate, endDate) => {
  if (!startDate || !endDate) return [];
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  const monthsAndWeeks = [];
  
  let current = new Date(start.getFullYear(), start.getMonth(), 1);
  
  while (current <= end) {
    const year = current.getFullYear();
    const month = current.getMonth();
    const monthName = months[month];
    
    // Add all weeks for this month
    for (let week = 0; week < 4; week++) {
      monthsAndWeeks.push({
        year,
        month: monthName,
        monthIndex: month,
        week: weeks[week],
        weekIndex: week,
        date: new Date(current)
      });
    }
    
    // Move to next month
    current.setMonth(current.getMonth() + 1);
  }
  
  return monthsAndWeeks;
};

function getMonthWeek(dateStr) {
  const date = parseDate(dateStr);
  if (!date) return { monthIdx: null, weekIdx: null };
  
  const monthIdx = date.getMonth();
  const day = date.getDate();
  let weekIdx = 0;
  if (day > 21) weekIdx = 3;
  else if (day > 14) weekIdx = 2;
  else if (day > 7) weekIdx = 1;
  else weekIdx = 0;
  return { monthIdx, weekIdx };
}

const RoadmapTable = ({ activities: propActivities, initialYear = 2025, selectedProject, defaultYear = 2025 }) => {
  const [selectedYear, setSelectedYear] = useState(defaultYear || initialYear);
  const [activities, setActivities] = useState(propActivities || []);
  const [loading, setLoading] = useState(false);
  const [tooltip, setTooltip] = useState({
    visible: false,
    content: "",
    x: 0,
    y: 0,
    direction: 'right'
  });
  const [selectedCells, setSelectedCells] = useState(new Set());

  const debouncedSetTooltip = useMemo(
    () => debounce(setTooltip, 50),
    []
  );

  useEffect(() => {
    return () => debouncedSetTooltip.cancel();
  }, [debouncedSetTooltip]);

  useEffect(() => {
    if (propActivities) return;
    if (!selectedProject) return;
    
    setLoading(true);
    // axios.get("/api/activities/designdevactivities")
    axios.get("/api/activities/designdevactivities")
      .then(res => {
        // Filter activities to only show those for the selected project
        const projectActivities = res.data.filter(activity => activity.projectId === selectedProject._id);
        setActivities(projectActivities);
      })
      .catch(() => setActivities([]))
      .finally(() => setLoading(false));
  }, [propActivities, selectedProject]);

  // Update selected year when project changes
  useEffect(() => {
    if (defaultYear && defaultYear !== selectedYear) {
      setSelectedYear(defaultYear);
    }
  }, [defaultYear, selectedYear]);

  // Calculate the date range for the roadmap
  const roadmapDateRange = useMemo(() => {
    if (!selectedProject || !selectedProject.startDate || !selectedProject.endDate) {
      return { startYear: selectedYear, endYear: selectedYear };
    }
    
    const startDate = parseDate(selectedProject.startDate);
    const endDate = parseDate(selectedProject.endDate);
    
    if (!startDate || !endDate) {
      return { startYear: selectedYear, endYear: selectedYear };
    }
    
    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();
    
    // Also check activities for extended range
    let minYear = startYear;
    let maxYear = endYear;
    
    activities.forEach(activity => {
      if (activity.targetDate) {
        const targetDate = parseDate(activity.targetDate);
        if (targetDate) {
          const targetYear = targetDate.getFullYear();
          minYear = Math.min(minYear, targetYear);
          maxYear = Math.max(maxYear, targetYear);
        }
      }
      if (activity.finishDate) {
        const finishDate = parseDate(activity.finishDate);
        if (finishDate) {
          const finishYear = finishDate.getFullYear();
          minYear = Math.min(minYear, finishYear);
          maxYear = Math.max(maxYear, finishYear);
        }
      }
    });
    
    return { startYear: minYear, endYear: maxYear };
  }, [selectedProject, activities, selectedYear]);

  // Generate all months and weeks for the roadmap
  const roadmapMonthsAndWeeks = useMemo(() => {
    if (!selectedProject) {
      // Fallback to single year
      return months.map((month, monthIdx) => 
        weeks.map((week, weekIdx) => ({
          year: selectedYear,
          month,
          monthIndex: monthIdx,
          week,
          weekIndex: weekIdx,
          date: new Date(selectedYear, monthIdx, weekIdx * 7 + 1)
        }))
      ).flat();
    }
    
    const startDate = parseDate(selectedProject.startDate);
    const endDate = parseDate(selectedProject.endDate);
    
    // If we have project dates, use them
    if (startDate && endDate) {
      return getMonthsAndWeeksForRange(startDate, endDate);
    }
    
    // Fallback to activities date range
    let minDate = null;
    let maxDate = null;
    
    activities.forEach(activity => {
      if (activity.targetDate) {
        const targetDate = parseDate(activity.targetDate);
        if (targetDate) {
          if (!minDate || targetDate < minDate) minDate = targetDate;
          if (!maxDate || targetDate > maxDate) maxDate = targetDate;
        }
      }
      if (activity.finishDate) {
        const finishDate = parseDate(activity.finishDate);
        if (finishDate) {
          if (!minDate || finishDate < minDate) minDate = finishDate;
          if (!maxDate || finishDate > maxDate) maxDate = finishDate;
        }
      }
    });
    
    if (minDate && maxDate) {
      return getMonthsAndWeeksForRange(minDate, maxDate);
    }
    
    // Final fallback to selected year
    return months.map((month, monthIdx) => 
      weeks.map((week, weekIdx) => ({
        year: selectedYear,
        month,
        monthIndex: monthIdx,
        week,
        weekIndex: weekIdx,
        date: new Date(selectedYear, monthIdx, weekIdx * 7 + 1)
      }))
    ).flat();
  }, [selectedProject, activities, selectedYear]);

  const handleCellClick = useCallback((activityName, month, weekIdx, rowType) => {
    const cellKey = `${activityName}-${month}-${weekIdx}-${rowType}`;
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cellKey)) {
        newSet.delete(cellKey);
      } else {
        newSet.add(cellKey);
      }
      return newSet;
    });
  }, []);

  const handleCellHover = useCallback((e, activity, month, weekIdx, type) => {
    const isNearRightEdge = window.innerWidth - e.clientX < 200;
    const date = type === 'planned' ? activity.targetDate : activity.finishDate;
    
    let formattedDate = `No ${type} date`;
    if (date) {
      const dateObj = parseDate(date);
      if (dateObj) {
        formattedDate = dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
        });
      }
    }

    debouncedSetTooltip({
      visible: true,
      content: `${type === 'planned' ? 'Planned' : 'Actual'}: ${activity.name} (${month} ${weeks[weekIdx]}) - ${type === 'planned' ? 'Target' : 'Finish'}: ${formattedDate}`,
      x: e.clientX,
      y: e.clientY,
      direction: isNearRightEdge ? 'left' : 'right'
    });
  }, [debouncedSetTooltip]);

  const mappedActivities = useMemo(() => {
    return (activities || []).map(activity => {
      const { targetDate, finishDate, activityName } = activity;
      const timeline = { Planned: {}, Actual: {} };

      // Initialize timeline for all months in the roadmap
      roadmapMonthsAndWeeks.forEach(({ month, year }) => {
        if (!timeline.Planned[month]) {
        timeline.Planned[month] = [false, false, false, false];
        timeline.Actual[month] = [false, false, false, false];
        }
      });

      if (targetDate) {
        const { monthIdx, weekIdx } = getMonthWeek(targetDate);
        if (monthIdx !== null && weekIdx !== null) {
          const month = months[monthIdx];
          const targetYear = new Date(targetDate).getFullYear();
          
          // Always highlight the target date if it's valid, regardless of roadmap range
          if (monthIdx >= 0 && monthIdx < 12 && weekIdx >= 0 && weekIdx < 4) {
            // Ensure the month is initialized in timeline
            if (!timeline.Planned[month]) {
              timeline.Planned[month] = [false, false, false, false];
            }
            timeline.Planned[month][weekIdx] = true;
          }
        }
      }

      if (finishDate) {
        const { monthIdx, weekIdx } = getMonthWeek(finishDate);
        if (monthIdx !== null && weekIdx !== null) {
          const month = months[monthIdx];
          const finishYear = new Date(finishDate).getFullYear();
          
          // Always highlight the finish date if it's valid, regardless of roadmap range
          if (monthIdx >= 0 && monthIdx < 12 && weekIdx >= 0 && weekIdx < 4) {
            // Ensure the month is initialized in timeline
            if (!timeline.Actual[month]) {
              timeline.Actual[month] = [false, false, false, false];
            }
            timeline.Actual[month][weekIdx] = true;
            
            // Fill the weeks between target date and finish date with green
            if (targetDate) {
              const targetDateObj = parseDate(targetDate);
              const finishDateObj = parseDate(finishDate);
              
              if (targetDateObj && finishDateObj && targetDateObj <= finishDateObj) {
                // Fill all months and weeks in the range between target and finish dates
                roadmapMonthsAndWeeks.forEach(({ month: roadmapMonth, monthIndex, year, weekIndex }) => {
                  const monthDate = new Date(year, monthIndex, weekIndex * 7 + 1);
                  
                  if (monthDate >= targetDateObj && monthDate <= finishDateObj) {
                    // Ensure the month is initialized in timeline
                    if (!timeline.Actual[roadmapMonth]) {
                      timeline.Actual[roadmapMonth] = [false, false, false, false];
                    }
                    timeline.Actual[roadmapMonth][weekIndex] = true;
                  }
                });
              }
            }
          }
        }
      }

      return {
        name: activityName || activity.name || "Unnamed Activity",
        timeline,
        targetDate,
        finishDate
      };
    });
  }, [activities, roadmapMonthsAndWeeks]);

  const MemoizedCell = useCallback(({ active, isSelected, color, onHover, onClick, children }) => {
    return (
      <td
        style={{
          border: '1px solid #e5e7eb',
          cursor: 'pointer',
          transition: 'all 0.3s',
          width: '60px',
          height: '48px',
          borderLeft: '1px solid #e5e7eb',
          borderRight: '1px solid #e5e7eb',
          backgroundColor: isSelected ? color : active ? color : '#f9fafb',
          color: (isSelected || active) ? 'white' : '#d1d5db',
          fontWeight: (isSelected || active) ? 'bold' : 'normal',
          boxShadow: (isSelected || active) ? 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)' : 'none'
        }}
        onClick={onClick}
        onMouseEnter={onHover}
        onMouseMove={onHover}
        onMouseLeave={() => setTooltip(prev => ({ ...prev, visible: false }))}
      >
        {(isSelected || active) && children}
      </td>
    );
  }, []);

  // Group months by year for display
  const monthsByYear = useMemo(() => {
    const grouped = {};
    roadmapMonthsAndWeeks.forEach(({ year, month, monthIndex }) => {
      if (!grouped[year]) {
        grouped[year] = [];
      }
      if (!grouped[year].find(m => m.month === month)) {
        grouped[year].push({ month, monthIndex, year });
      }
    });
    return grouped;
  }, [roadmapMonthsAndWeeks]);

  return (
    <div style={{
      overflowX: 'auto',
      borderRadius: '12px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      backgroundColor: 'white',
      border: '1px solid #f3f4f6',
      padding: '24px',
      position: 'relative'
    }}>
      <div style={{
        position: 'absolute',
        right: '24px',
        top: '24px',
        display: 'flex',
        alignItems: 'center',
        zIndex: 20
      }}>
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            display: 'flex',
            alignItems: 'center',
            paddingRight: '12px',
            pointerEvents: 'none'
          }}>
            <svg style={{ width: '20px', height: '20px', color: '#059669' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </div>
          <select
            style={{
              appearance: 'none',
              background: 'linear-gradient(to bottom, #ecfdf5, #d1fae5)',
              border: '2px solid #34d399',
              color: '#065f46',
              fontWeight: 600,
              borderRadius: '8px',
              paddingLeft: '16px',
              paddingRight: '40px',
              paddingTop: '8px',
              paddingBottom: '8px',
              outline: 'none',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
          >
            {getYearOptions(selectedProject).map(year => (
              <option key={year} value={year} style={{ backgroundColor: 'white', color: '#065f46' }}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '24px'
      }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#065f46',
          letterSpacing: '0.025em',
          background: 'linear-gradient(to right, #d1fae5, #ecfdf5)',
          paddingLeft: '32px',
          paddingRight: '32px',
          paddingTop: '12px',
          paddingBottom: '12px',
          borderRadius: '9999px',
          boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)'
        }}>
          {selectedProject?.name || 'Project'} Timeline Roadmap {roadmapDateRange.startYear}-{roadmapDateRange.endYear}
        </h2>
      </div>

      {tooltip.visible && (
        <div
          style={{
            position: 'fixed',
            pointerEvents: 'none',
            zIndex: 50,
            transition: 'opacity 0.3s',
            left: tooltip.direction === 'right' ? `${tooltip.x + 15}px` : 'auto',
            right: tooltip.direction === 'left' ? `${window.innerWidth - tooltip.x + 15}px` : 'auto',
            top: `${tooltip.y + 15}px`,
            transform: 'translateY(-50%)',
            animation: 'fadeIn 0.2s ease-out forwards'
          }}
        >
          <div style={{
            backgroundColor: '#1f2937',
            color: 'white',
            fontSize: '12px',
            fontWeight: 500,
            paddingLeft: '12px',
            paddingRight: '12px',
            paddingTop: '8px',
            paddingBottom: '8px',
            borderRadius: '8px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            whiteSpace: 'nowrap'
          }}>
            {tooltip.content}
            <div style={{
              position: 'absolute',
              width: '8px',
              height: '8px',
              backgroundColor: '#1f2937',
              transform: tooltip.direction === 'right' ? 'rotate(45deg) translateX(-4px)' : 'rotate(45deg) translateX(4px)',
              left: tooltip.direction === 'right' ? '0' : 'auto',
              right: tooltip.direction === 'left' ? '0' : 'auto',
              top: '50%',
              marginTop: '-4px'
            }}></div>
          </div>
        </div>
      )}

      <div style={{ overflowX: 'auto', maxHeight: '70vh', overflowY: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 30, backgroundColor: 'white' }}>
          <tr>
            <th
              style={{
                backgroundColor: '#f9fafb',
                paddingLeft: '16px',
                paddingRight: '16px',
                paddingTop: '12px',
                paddingBottom: '12px',
                textAlign: 'left',
                position: 'sticky',
                left: 0,
                  zIndex: 40,
                fontWeight: 'bold',
                color: '#374151',
                letterSpacing: '0.025em',
                width: '200px',
                borderRight: '2px solid #e5e7eb',
                boxShadow: '4px 0 6px -4px rgba(0,0,0,0.1)'
              }}
              rowSpan={3}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '14px' }}>Activity Name</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: '#3b82f6', marginRight: '4px' }}></div>
                    <span style={{ fontSize: '12px' }}>Target Date</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: '#10b981', marginRight: '4px' }}></div>
                    <span style={{ fontSize: '12px' }}>Finish Date</span>
                  </div>
                </div>
              </div>
            </th>
              {Object.entries(monthsByYear).map(([year, yearMonths]) => 
                yearMonths.map(({ month, monthIndex }, idx) => (
              <th
                    key={`${year}-${month}`}
                style={{
                  paddingLeft: 0,
                  paddingRight: 0,
                  paddingTop: '12px',
                  paddingBottom: '12px',
                  textAlign: 'center',
                  borderLeft: idx === 0 ? 'none' : '2px solid #d1d5db',
                  borderRight: '2px solid #d1d5db',
                  borderTop: '2px solid #d1d5db',
                  borderBottom: '1px solid #e5e7eb',
                  background: 'linear-gradient(to bottom, #f8fafc, #f1f5f9)',
                  fontWeight: 600,
                  color: '#4b5563',
                      width: '240px',
                      position: 'sticky',
                      top: 0,
                      zIndex: 30
                }}
                colSpan={4}
              >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span>{month}</span>
                      <span style={{ fontSize: '10px', color: '#6b7280' }}>{year}</span>
                    </div>
              </th>
                ))
              )}
          </tr>
          <tr>
              {Object.entries(monthsByYear).map(([year, yearMonths]) => 
                yearMonths.map(({ month }) =>
              weeks.map((week, wIdx) => (
                <th
                      key={`${year}-${month}-${week}`}
                  style={{
                    paddingLeft: 0,
                    paddingRight: 0,
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    fontSize: '12px',
                    fontWeight: 500,
                    borderBottom: '2px solid #d1d5db',
                    borderLeft: wIdx === 0 ? '2px solid #d1d5db' : '1px solid #e5e7eb',
                    borderRight: wIdx === 3 ? '2px solid #d1d5db' : 'none',
                    color: '#6b7280',
                    width: '60px',
                    height: '32px',
                        backgroundColor: '#f9fafb',
                        position: 'sticky',
                        top: '48px',
                        zIndex: 30
                  }}
                >
                  {week}
                </th>
              ))
                )
            )}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
                <td colSpan={Object.values(monthsByYear).flat().length * 4 + 1} style={{ textAlign: 'center', paddingTop: '48px', paddingBottom: '48px', color: '#6b7280' }}>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#10b981',
                    borderRadius: '9999px',
                    animation: 'bounce 1s infinite',
                    animationDelay: '0.1s'
                  }}></div>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#10b981',
                    borderRadius: '9999px',
                    animation: 'bounce 1s infinite',
                    animationDelay: '0.2s'
                  }}></div>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#10b981',
                    borderRadius: '9999px',
                    animation: 'bounce 1s infinite',
                    animationDelay: '0.3s'
                  }}></div>
                </div>
                <p style={{ marginTop: '16px' }}>Loading activities...</p>
              </td>
            </tr>
          ) : mappedActivities.length === 0 ? (
            <tr>
                <td colSpan={Object.values(monthsByYear).flat().length * 4 + 1} style={{ textAlign: 'center', paddingTop: '48px', paddingBottom: '48px', color: '#6b7280' }}>
                <svg style={{ width: '48px', height: '48px', margin: '0 auto', color: '#d1d5db' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <p style={{ marginTop: '16px', fontSize: '16px', fontWeight: '500', color: '#374151' }}>
                  Since not a single activity has been added yet, Roadmap cannot be generated.
                </p>
                <p style={{ marginTop: '8px', fontSize: '14px', color: '#6b7280' }}>
                  Please add activities under Design and Development Plan for project "{selectedProject?.name || 'this project'}" to generate the roadmap.
                </p>
              </td>
            </tr>
          ) : mappedActivities.map((activity, idx) => [
            <tr key={activity.name + "-planned"} style={{ transition: 'background-color 0.2s' }}>
              <td
                style={{
                  fontWeight: 600,
                  paddingLeft: '16px',
                  paddingRight: '16px',
                  paddingTop: '12px',
                  paddingBottom: '12px',
                  border: '1px solid #e5e7eb',
                  position: 'sticky',
                  left: 0,
                  backgroundColor: 'white',
                    zIndex: 20,
                  textAlign: 'left',
                  width: '200px',
                  height: '48px',
                  boxShadow: '4px 0 6px -4px rgba(0,0,0,0.1)',
                  borderBottom: '1px solid #e5e7eb'
                }}
                rowSpan={2}
              >
                <div style={{ width: '100%', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={activity.name}>
                  {activity.name}
                </div>
              </td>
                {Object.entries(monthsByYear).map(([year, yearMonths]) => 
                  yearMonths.map(({ month }) =>
                (activity.timeline?.Planned?.[month] || [false, false, false, false]).map((active, i) => {
                  const cellKey = `${activity.name}-${month}-${i}-planned`;
                  return (
                    <MemoizedCell
                          key={`${year}-${month}-planned-${i}`}
                      active={active}
                      isSelected={selectedCells.has(cellKey)}
                      color="#3b82f6"
                      onHover={(e) => handleCellHover(e, activity, month, i, 'planned')}
                      onClick={() => handleCellClick(activity.name, month, i, 'planned')}
                    >
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        height: '100%',
                        animation: 'pulse 2s infinite'
                      }}>
                        ●
                      </span>
                    </MemoizedCell>
                  )
                })
                  )
              )}
            </tr>,
            <tr key={activity.name + "-actual"} style={{ transition: 'background-color 0.2s' }}>
                {Object.entries(monthsByYear).map(([year, yearMonths]) => 
                  yearMonths.map(({ month }) =>
                (activity.timeline?.Actual?.[month] || [false, false, false, false]).map((active, i) => {
                  const cellKey = `${activity.name}-${month}-${i}-actual`;
                  return (
                    <MemoizedCell
                          key={`${year}-${month}-actual-${i}`}
                      active={active}
                      isSelected={selectedCells.has(cellKey)}
                      color="#10b981"
                      onHover={(e) => handleCellHover(e, activity, month, i, 'actual')}
                      onClick={() => handleCellClick(activity.name, month, i, 'actual')}
                    >
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        height: '100%',
                        animation: 'pulse 2s infinite'
                      }}>
                        ●
                      </span>
                    </MemoizedCell>
                  )
                })
                  )
              )}
            </tr>
          ])}
        </tbody>
      </table>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse {
          0% { opacity: 0.8; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 0.8; transform: scale(1); }
        }
        table {
          will-change: transform;
        }
        td, th {
          will-change: transform, background-color;
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
};

export default RoadmapTable;