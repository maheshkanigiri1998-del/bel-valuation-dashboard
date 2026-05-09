import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // State Variables (The Input Cells)
  const [wacc, setWacc] = useState(7.5);
  const [terminalGrowth, setTerminalGrowth] = useState(2.0);
  const [impliedSharePrice, setImpliedSharePrice] = useState(0);

  // The DCF Math Engine (The Excel Formulas)
  useEffect(() => {
    // 1. Bring in the hardcoded data from your Excel model (in Billions to keep the math clean)
    const freeCashFlows = [108.99, 125.34, 144.14, 165.77, 190.63];
    const sharesOutstanding = 7.31;
    
    // Convert percentages to decimals
    const waccDec = wacc / 100;
    const tgDec = terminalGrowth / 100;

    // Safety check: WACC must be higher than Terminal Growth, or the math breaks
    if (waccDec <= tgDec) {
      setImpliedSharePrice(0);
      return;
    }

    // 2. Calculate Present Value (PV) of the 5-Year Free Cash Flows
    let sumPvFcf = 0;
    for (let i = 0; i < 5; i++) {
      const year = i + 1;
      const discountFactor = Math.pow(1 / (1 + waccDec), year);
      sumPvFcf += freeCashFlows[i] * discountFactor;
    }

    // 3. Calculate Terminal Value (Gordon Growth Model) and discount it
    const finalYearFcf = freeCashFlows[4];
    const terminalValue = (finalYearFcf * (1 + tgDec)) / (waccDec - tgDec);
    const pvOfTerminalValue = terminalValue * Math.pow(1 / (1 + waccDec), 5);

    // 4. Calculate Enterprise Value and final Share Price
    const enterpriseValue = sumPvFcf + pvOfTerminalValue;
    const sharePrice = enterpriseValue / sharesOutstanding;

    // Update the dashboard (rounded to 2 decimal places)
    setImpliedSharePrice(Number(sharePrice.toFixed(2)));

  }, [wacc, terminalGrowth]); // The array tells React to re-run the math ONLY when these two numbers change.

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8 font-sans flex flex-col justify-center">
      <div className="max-w-4xl mx-auto w-full">
        
        {/* Header Section */}
        <header className="mb-8 border-b border-slate-700 pb-4 text-center md:text-left">
          <h1 className="text-4xl font-bold text-emerald-400 tracking-tight">BEL Valuation Dashboard</h1>
          <p className="text-slate-400 text-sm mt-2 uppercase tracking-widest">DCF Engine v1.0 • Live</p>
        </header>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Column: Control Panel */}
          <div className="col-span-1 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-2xl">
            <h2 className="text-xl font-semibold mb-6 border-b border-slate-600 pb-2 text-slate-200">Key Assumptions</h2>
            
            {/* WACC Input */}
            <div className="mb-6">
              <label className="block text-slate-400 text-sm mb-2 font-medium">WACC / Discount Rate (%)</label>
              <input 
                type="number" 
                value={wacc} 
                onChange={(e) => setWacc(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white font-mono text-lg focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all" 
                step="0.1"
              />
            </div>

            {/* Terminal Growth Input */}
            <div className="mb-4">
              <label className="block text-slate-400 text-sm mb-2 font-medium">Terminal Growth Rate (%)</label>
              <input 
                type="number" 
                value={terminalGrowth} 
                onChange={(e) => setTerminalGrowth(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white font-mono text-lg focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                step="0.1" 
              />
            </div>
          </div>

          {/* Right Column: Output Display */}
          <div className="col-span-1 md:col-span-2 bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-2xl flex flex-col justify-center items-center relative overflow-hidden">
            {/* Subtle background glow effect */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-600 to-teal-400"></div>
            
            <h2 className="text-lg text-slate-400 mb-4 font-medium uppercase tracking-wider">Implied Share Price</h2>
            <div className="text-8xl font-bold text-emerald-400 flex items-center gap-2 my-4 drop-shadow-lg">
              <span className="text-5xl text-emerald-600 -mt-4">₹</span>{impliedSharePrice}
            </div>
            <p className="text-slate-500 mt-4 text-sm font-medium">Based on 5-Year Unlevered Free Cash Flow Build</p>
          </div>

        </div>
      </div>
    </div>
  )
}

export default App