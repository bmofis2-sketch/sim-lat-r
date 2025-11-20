import React, { useState, useEffect, useMemo } from 'react';

interface BuildingProps {
  isIsolated: boolean;
  magnitude: number;
  isRunning: boolean;
  elapsedTime: number;
}

const Building: React.FC<BuildingProps> = ({ isIsolated, magnitude, isRunning, elapsedTime }) => {
  const floors = Array.from({ length: 9 }, (_, i) => i); // 0 to 8 (Ground to 8th floor)
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Random rotation angles for collapse effect (memoized so they don't change every frame)
  const collapseAngles = useMemo(() => {
    return floors.map(() => Math.random() * 10 - 5); // Random tilt between -5 and 5 degrees
  }, []);

  // Reset collapse state when simulation stops
  useEffect(() => {
    if (!isRunning) {
      setIsCollapsed(false);
    }
  }, [isRunning]);

  // Check for collapse conditions
  useEffect(() => {
    if (!isRunning || isIsolated || isCollapsed) return;

    // Collapse Logic Update:
    // Real buildings don't collapse instantly in 2 seconds even in Mag 8+.
    // They have ductility and withstand cycles before failure.
    
    // Threshold starts at 7.2
    if (magnitude >= 7.2) {
        // Calculate a dynamic survival time based on magnitude.
        // Lower magnitude = longer survival time.
        // Mag 7.2 -> ~15 seconds
        // Mag 8.0 -> ~9 seconds
        // Mag 9.0 -> ~5 seconds
        const survivalTimeLimit = Math.max(5, 15 - (magnitude - 7.2) * 5.5);

        if (elapsedTime > survivalTimeLimit) {
           // Add a small randomness so it doesn't look like a scripted timer every time
           if (Math.random() > 0.01) {
             setIsCollapsed(true);
           }
        }
    }
  }, [isRunning, elapsedTime, magnitude, isIsolated, isCollapsed]);

  const calculateDisplacement = (floorIndex: number, time: number) => {
    if (!isRunning || magnitude < 1) return 0;

    // TUNED PHYSICS: Reduced amplitude for more realism
    const intensity = Math.pow(magnitude, 2) * 0.15; 
    
    if (isIsolated) {
      // ISOLATED PHYSICS
      // Period is longer (slower sway)
      const period = 2.5; 
      
      // REMOVED PHASE SHIFT: Building moves as a rigid body with the isolator
      const baseMovement = Math.sin(time * (Math.PI * 2 / period)) * intensity * 0.8;
      
      // Minimal inter-story drift, strictly in phase with base
      const drift = Math.sin(time * (Math.PI * 2 / period)) * (floorIndex * 0.05);
      
      return baseMovement + drift;
    } else {
      // FIXED BASE PHYSICS
      // Period is short (violent shaking)
      const period = 0.6;
      // Phase shift creates the "whiplash" effect
      const phase = floorIndex * 0.2; 
      
      // Displacement grows with height
      const heightFactor = Math.pow((floorIndex + 1) / 9, 1.2);
      
      return Math.sin(time * (Math.PI * 2 / period) - phase) * intensity * heightFactor * 1.5;
    }
  };

  const getStressColor = (floorIndex: number) => {
    if (!isRunning) return 'border-gray-400 bg-slate-200';
    if (isCollapsed) return 'border-red-900 bg-red-200'; // Collapsed state
    
    if (isIsolated) {
      return 'border-green-500 bg-slate-200';
    } else {
      // Stress calculation based on relative drift
      const displacement = calculateDisplacement(floorIndex, elapsedTime);
      const prevDisplacement = floorIndex > 0 ? calculateDisplacement(floorIndex - 1, elapsedTime) : 0;
      const relativeDrift = Math.abs(displacement - prevDisplacement);

      // Thresholds for coloring
      if (relativeDrift > 1.5) return 'border-red-600 bg-red-100';
      if (relativeDrift > 0.8) return 'border-orange-500 bg-orange-50';
      if (relativeDrift > 0.3) return 'border-yellow-400 bg-yellow-50';
      return 'border-gray-400 bg-slate-200';
    }
  };

  // Render logic for a single floor
  const renderFloor = (floorIndex: number) => {
    const displacement = isCollapsed ? 0 : calculateDisplacement(floorIndex, elapsedTime);
    const stressClass = getStressColor(floorIndex);
    const isShop = floorIndex === 0;
    
    // Collapse styling
    const collapseStyle: React.CSSProperties = isCollapsed ? {
      transform: `translateY(${300 - (floorIndex * 12)}px) rotate(${collapseAngles[floorIndex]}deg) scaleY(0.6)`,
      opacity: 0.8,
      filter: 'grayscale(50%)',
      boxShadow: 'none'
    } : {
      transform: `translateX(${displacement}px)`,
    };

    // Specific classes for shop vs residential floors
    const floorHeightClass = "h-8"; 

    return (
      <div
        key={floorIndex}
        className={`w-32 ${floorHeightClass} border-x-4 ${stressClass} relative flex justify-around items-end transition-transform duration-75 ease-linear will-change-transform shadow-sm z-10 overflow-hidden`}
        style={collapseStyle}
      >
        {isShop ? (
          // SHOP DESIGN (Ground Floor)
          <>
            {/* Signboard Area */}
            <div className={`absolute top-0 left-0 w-full h-2 z-20 ${isIsolated ? 'bg-emerald-700' : 'bg-orange-700'} flex items-center justify-center`}>
                <div className="w-20 h-0.5 bg-white/30"></div>
            </div>
            
            {/* Shop Frontage */}
            <div className="w-full h-5 flex items-end justify-between px-1 pb-0 mb-0.5">
               {/* Large Glass Window Left */}
               <div className="w-10 h-5 bg-blue-300 border border-blue-400 opacity-70 relative group-hover:opacity-90 transition-opacity">
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/40 to-transparent"></div>
               </div>
               
               {/* Door */}
               <div className="w-5 h-6 bg-gray-700 border-x border-t border-gray-600 mb-0"></div>
               
               {/* Large Glass Window Right */}
               <div className="w-10 h-5 bg-blue-300 border border-blue-400 opacity-70 relative group-hover:opacity-90 transition-opacity">
                   <div className="absolute inset-0 bg-gradient-to-tr from-white/40 to-transparent"></div>
               </div>
            </div>
            <span className="absolute right-1 top-2 text-[6px] text-gray-500 font-bold tracking-tighter">MAĞAZA</span>
          </>
        ) : (
          // RESIDENTIAL FLOOR DESIGN (Upper Floors)
          <div className="w-full h-full flex justify-around items-center">
            {/* Windows */}
            <div className={`w-4 h-5 ${isCollapsed ? 'bg-gray-700 border-gray-800' : 'bg-sky-300 border-sky-400'} shadow-inner`}></div>
            <div className={`w-4 h-5 ${isCollapsed ? 'bg-gray-700 border-gray-800' : 'bg-sky-300 border-sky-400'} shadow-inner`}></div>
            <div className={`w-4 h-5 ${isCollapsed ? 'bg-gray-700 border-gray-800' : 'bg-sky-300 border-sky-400'} shadow-inner`}></div>
            <span className="absolute right-1 text-[8px] text-gray-500">{floorIndex}</span>
          </div>
        )}
        
        {/* Cracks overlay if high stress */}
        {!isIsolated && isRunning && magnitude > 6 && !isCollapsed && (
             <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cracked-concrete.png')] pointer-events-none"></div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center relative h-[400px] justify-end w-48 select-none group">
      
      {/* Roof with Label attached */}
      <div 
        className={`w-36 h-2 bg-slate-600 rounded-t-md transition-transform duration-75 ease-linear shadow-lg z-20 relative flex justify-center`}
        style={{ 
          transform: isCollapsed 
            ? 'translateY(280px) rotate(5deg)' // Roof falls on collapse
            : `translateX(${calculateDisplacement(9, elapsedTime)}px)` 
        }}
      >
         {/* Signage on Roof */}
         <div className="absolute bottom-2 flex flex-col items-center w-64 pointer-events-none">
             <div className={`font-bold text-sm text-center mb-0.5 drop-shadow-md shadow-black ${isIsolated ? 'text-emerald-300' : 'text-slate-200'}`}>
              {isIsolated ? "BM Vizyon Konutları" : "Sabit Tabanlı Yapı"}
            </div>

            {isCollapsed && (
              <div className="bg-red-600 text-white px-2 py-0.5 rounded font-bold text-xs animate-bounce shadow-lg shadow-red-900/50">
                YIKILDI!
              </div>
            )}

            {isIsolated && isRunning && magnitude > 7 && (
               <div className="bg-green-600 text-white px-2 py-0.5 rounded text-[10px] font-medium shadow-lg shadow-green-900/50">
                 GÜVENLİ
               </div>
            )}
         </div>
      </div>

      {/* Dust Cloud Effect on Collapse */}
      {isCollapsed && (
        <div className="absolute bottom-0 w-64 h-32 bg-stone-500 rounded-full blur-xl opacity-40 animate-pulse z-30 pointer-events-none"></div>
      )}

      {/* Floors */}
      {[...floors].reverse().map((floorIndex) => renderFloor(floorIndex))}

      {/* Foundation / Isolators */}
      <div className="w-40 relative z-40 mt-1">
        {isIsolated ? (
          <div className="h-12 w-full flex justify-around items-end relative">
             {[1, 2].map((i) => {
               // Isolator Physics Correction:
               // buildingSway is the displacement of the building bottom.
               // We want the isolator top to move with the building.
               const buildingSway = calculateDisplacement(0, elapsedTime);
               
               // Skew logic:
               // If building moves RIGHT (+x), top of isolator goes RIGHT.
               // CSS skewX: Negative angle tilts top to the right relative to bottom.
               // So we use negative buildingSway for the angle.
               
               return (
                 <div key={i} className="flex flex-col items-center w-8 relative">
                    <div 
                      className="w-full h-2 bg-gray-800"
                      style={{ transform: `translateX(${buildingSway}px)` }}
                    />
                    <div 
                      className="w-6 h-8 bg-gray-900 overflow-hidden relative origin-bottom"
                      style={{ 
                        transform: `skewX(${-buildingSway * 1.5}deg) translateX(${buildingSway * 0.5}px)` 
                      }}
                    >
                      <div className="absolute inset-0 bg-yellow-500 opacity-20 w-2 mx-auto"></div>
                      <div className="w-full h-1 bg-gray-700 mt-1"></div>
                      <div className="w-full h-1 bg-gray-700 mt-1"></div>
                      <div className="w-full h-1 bg-gray-700 mt-1"></div>
                    </div>
                    <div className="w-full h-2 bg-gray-800 mt-auto" />
                 </div>
               )
             })}
          </div>
        ) : (
          <div className="h-4 w-full bg-slate-800 rounded-sm flex justify-center items-center shadow-xl">
            <span className="text-[9px] text-white opacity-50">Sabit Temel</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Building;