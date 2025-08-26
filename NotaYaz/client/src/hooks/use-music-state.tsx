import { useState, useCallback } from "react";
import { getTimeSignatureValue, calculateMeasureDuration } from "@/lib/music-utils";

export interface MusicalElement {
  id: string;
  type: string;
  x: number;
  y: number;
  duration?: number;
  pitch?: string;
}

export interface Measure {
  id: string;
  elements: MusicalElement[];
  currentDuration: number;
  maxDuration: number;
}

export interface StaffData {
  id: number;
  clef: string | null;
  timeSignature: string | null;
  measures: Measure[];
}

export interface MusicState {
  getStaffData: (staffId: number) => StaffData;
  canPlaceElement: (staffId: number, elementType: string) => boolean;
  placeElement: (staffId: number, elementType: string, x: number, y: number, duration?: number, pitch?: string) => boolean;
  deleteElementAt: (staffId: number, x: number, y: number) => boolean;
  getAllNotes: () => Array<{ pitch: string; duration: number; startTime: number }>;
  clearStaff: (staffId: number) => void;
  clearAll: () => void;
  undo: () => void;
  isAddingNotes: boolean;
}

export function useMusicState(): MusicState {
  const [staffs, setStaffs] = useState<Map<number, StaffData>>(
    new Map([
      [1, { id: 1, clef: null, timeSignature: null, measures: [] }],
      [2, { id: 2, clef: null, timeSignature: null, measures: [] }]
    ])
  );
  const [history, setHistory] = useState<Map<number, StaffData>[]>([]);
  const [isAddingNotes, setIsAddingNotes] = useState(false);

  const getStaffData = useCallback((staffId: number): StaffData => {
    return staffs.get(staffId) || { id: staffId, clef: null, timeSignature: null, measures: [] };
  }, [staffs]);

  const canPlaceElement = useCallback((staffId: number, elementType: string): boolean => {
    const staff = staffs.get(staffId);
    if (!staff) return false;

    // Clef placement rules - prevent multiple clefs
    if (elementType.includes("clef")) {
      return staff.clef === null; // Can only place if no clef exists
    }

    // Time signature placement rules - prevent multiple time signatures
    if (elementType.includes("time")) {
      return staff.clef !== null && staff.timeSignature === null; // Need clef, but no existing time signature
    }

    // Note/rest placement rules
    if (elementType.includes("note") || elementType.includes("rest")) {
      return staff.clef !== null && staff.timeSignature !== null; // Need both clef and time signature
    }

    return true;
  }, [staffs]);

  const placeElement = useCallback((staffId: number, elementType: string, x: number, y: number, duration?: number, pitch?: string): boolean => {
    if (!canPlaceElement(staffId, elementType)) {
      return false;
    }

    setStaffs(prev => {
      // Save current state to history
      setHistory(prevHistory => [...prevHistory.slice(-9), new Map(prev)]); // Keep last 10 states
      
      const newStaffs = new Map(prev);
      const staffData = { ...getStaffData(staffId) };
      const staff1Data = getStaffData(1);

      const elementId = `${elementType}-${Date.now()}-${Math.random()}`;

      // Handle clef placement
      if (elementType.includes("clef")) {
        staffData.clef = elementType;
      }

      // Handle time signature placement
      else if (elementType.includes("time")) {
        const timeSignature = elementType.replace("time-", "").replace("-", "/");
        staffData.timeSignature = timeSignature;

        // Initialize first measure
        if (staffData.measures.length === 0) {
          const maxDuration = getTimeSignatureValue(timeSignature);
          staffData.measures = [{
            id: `measure-1-${Date.now()}`,
            elements: [],
            currentDuration: 0,
            maxDuration
          }];
        }
      }

      // Place notes and rests in measures
        if (elementType.includes("note") || elementType.includes("rest")) {
          if (!duration) {
            console.warn("Duration required for notes/rests");
            return prev;
          }

          // Find current measure or create new one
          let currentMeasure = staffData.measures[staffData.measures.length - 1];
          if (!currentMeasure) {
            const maxDuration = getTimeSignatureValue(staffData.timeSignature!);
            currentMeasure = {
              id: `measure-1-${Date.now()}`,
              elements: [],
              currentDuration: 0,
              maxDuration
            };
            staffData.measures.push(currentMeasure);
          }

          // Calculate current total elements in measure (including visual space)
          const currentElementCount = currentMeasure.elements.length;
          const maxElementsPerMeasure = 16; // Maximum 16 elements (sixteenth notes) per measure

          // Check if we're approaching element limit for visual fit
          if (currentElementCount >= maxElementsPerMeasure) {
            // Force move to next measure if we have space
            if (staffData.measures.length < 4) {
              const maxDuration = getTimeSignatureValue(staffData.timeSignature!);
              const newMeasure = {
                id: `measure-${staffData.measures.length + 1}-${Date.now()}`,
                elements: [],
                currentDuration: 0,
                maxDuration
              };
              staffData.measures.push(newMeasure);
              currentMeasure = newMeasure;
            } else {
              // No more measures available
              console.warn("Maximum measure capacity reached");
              return prev;
            }
          }

          // If current measure is full, try to create a new one (up to 4 total)
          if (currentMeasure.currentDuration + duration > currentMeasure.maxDuration) {
            if (staffData.measures.length < 4) {
              // Create new measure
              const maxDuration = getTimeSignatureValue(staffData.timeSignature!);
              const newMeasure = {
                id: `measure-${staffData.measures.length + 1}-${Date.now()}`,
                elements: [],
                currentDuration: 0,
                maxDuration
              };
              staffData.measures.push(newMeasure);
              currentMeasure = newMeasure;
            } else {
              // Can't add more measures, element doesn't fit
              console.warn("Cannot fit element - measures are full");
              return prev;
            }
          }

          // Check if element fits in current measure (both duration and visual space)
          if (currentMeasure.currentDuration + duration <= currentMeasure.maxDuration && 
              currentMeasure.elements.length < maxElementsPerMeasure) {
            // Add element to current measure
            const element: MusicalElement = {
              id: elementId,
              type: elementType,
              x,
              y,
              duration,
              pitch: elementType.includes("note") ? (pitch || "C4") : undefined
            };

            currentMeasure.elements.push(element);
            currentMeasure.currentDuration += duration;
          } else {
            // Element doesn't fit, return false
            console.warn("Element doesn't fit in current measure");
            return prev;
          }
        }

      newStaffs.set(staffId, staffData);
      return newStaffs;
    });

    return true;
  }, [canPlaceElement, getStaffData]);

  const getAllNotes = useCallback((): Array<{ pitch: string; duration: number; startTime: number }> => {
    const allNotes: Array<{ pitch: string; duration: number; startTime: number }> = [];

    // Process staff 1 first, then staff 2 (continuation)
    const staff1Data = getStaffData(1);
    const staff2Data = getStaffData(2);

    // Add staff 1 notes
    staff1Data.measures.forEach(measure => {
      measure.elements.forEach(element => {
        if (element.type.includes("note") && element.pitch && element.duration) {
          allNotes.push({
            pitch: element.pitch,
            duration: element.duration,
            startTime: 0
          });
        }
      });
    });

    // Add staff 2 notes as continuation
    staff2Data.measures.forEach(measure => {
      measure.elements.forEach(element => {
        if (element.type.includes("note") && element.pitch && element.duration) {
          allNotes.push({
            pitch: element.pitch,
            duration: element.duration,
            startTime: 0
          });
        }
      });
    });

    return allNotes;
  }, [getStaffData]);

  const clearStaff = useCallback((staffId: number) => {
    setStaffs(prev => {
      const newStaffs = new Map(prev);
      newStaffs.set(staffId, { id: staffId, clef: null, timeSignature: null, measures: [] });
      return newStaffs;
    });
  }, []);

  const deleteElementAt = useCallback((staffId: number, x: number, y: number): boolean => {
    const staff = staffs.get(staffId);
    if (!staff) return false;

    // Check if clicking on clef
    if (staff.clef && x >= 40 && x <= 90) {
      setStaffs(new Map(staffs.set(staffId, { ...staff, clef: null })));
      return true;
    }

    // Check if clicking on time signature
    if (staff.timeSignature && x >= 90 && x <= 120) {
      setStaffs(new Map(staffs.set(staffId, { ...staff, timeSignature: null })));
      return true;
    }

    // Check measures for notes/rests
    const measureStartX = 120;
    const measureWidth = 150;
    let found = false;

    const newMeasures = staff.measures.map(measure => {
      const measureIndex = staff.measures.indexOf(measure);
      const measureX = measureStartX + (measureIndex * measureWidth);

      if (x >= measureX && x <= measureX + measureWidth) {
        const newElements = measure.elements.filter(element => {
          const elementX = measureX + 10 + (measure.elements.indexOf(element) * 30);
          return !(x >= elementX - 15 && x <= elementX + 15);
        });

        if (newElements.length !== measure.elements.length) {
          found = true;
          return {
            ...measure,
            elements: newElements,
            currentDuration: calculateMeasureDuration(newElements)
          };
        }
      }
      return measure;
    });

    if (found) {
      setStaffs(new Map(staffs.set(staffId, { ...staff, measures: newMeasures })));
    }

    return found;
  }, [staffs]);

  const clearAll = useCallback(() => {
    setHistory(prevHistory => [...prevHistory.slice(-9), new Map(staffs)]);
    setStaffs(new Map([
      [1, { id: 1, clef: null, timeSignature: null, measures: [] }],
      [2, { id: 2, clef: null, timeSignature: null, measures: [] }]
    ]));
  }, [staffs]);

  const undo = useCallback(() => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setStaffs(new Map(previousState));
      setHistory(prev => prev.slice(0, -1));
    }
  }, [history]);

  return {
    getStaffData,
    canPlaceElement,
    placeElement,
    deleteElementAt,
    clearStaff,
    clearAll,
    undo,
    isAddingNotes
  };
}