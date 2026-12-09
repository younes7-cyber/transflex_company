/* Screen 6: My Revenue */
export default function Screen6Revenue() {
  const history = [
    { month: "May 2026", trips: 384, rev: "1,245,800 DZD", status: "Pending", date: "Pending Transfer" },
    { month: "Apr 2026", trips: 412, rev: "1,310,400 DZD", status: "Paid", date: "May 02, 2026" },
    { month: "Mar 2026", trips: 395, rev: "1,280,000 DZD", status: "Paid", date: "Apr 03, 2026" },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      <div className="px-8 pt-6 pb-4">
        <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">FINANCIALS</div>
        <div className="text-white text-2xl font-extrabold">My Revenue</div>
      </div>

      <div className="flex-1 flex gap-6 px-8 pb-8 overflow-hidden">
        {/* Left Side: Current Month */}
        <div className="w-[300px] flex flex-col gap-4">
          <div className="bg-gradient-to-br from-green/90 to-blue/90 p-6 rounded-2xl shadow-2xl relative overflow-hidden animate-shimmer">
            <div className="relative z-10">
              <div className="text-white/80 text-[10px] font-bold tracking-widest mb-1">CURRENT MONTH (LIVE)</div>
              <div className="text-white text-3xl font-black tracking-tight animate-count-pulse">1,245,800 <span className="text-lg text-white/80">DZD</span></div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-white bg-black/10 px-3 py-2 rounded-lg border border-white/10">
                <span>384 Trips Completed</span>
              </div>
            </div>
            <div className="absolute top-[-20px] right-[-20px] w-24 h-24 rounded-full bg-white/20 blur-xl" />
          </div>

          {/* Chart Mockup */}
          <div className="flex-1 bg-[#1E293B] border border-white/5 rounded-2xl p-5 shadow-lg flex flex-col">
            <div className="text-[10px] text-white/50 font-bold mb-4 tracking-widest">6-MONTH EVOLUTION</div>
            <div className="flex-1 flex items-end justify-between gap-2 border-b border-white/10 pb-2">
              {[60, 80, 75, 90, 85, 100].map((h, i) => (
                <div key={i} className="flex-1 bg-blue/50 rounded-t-sm hover:bg-blue transition-colors cursor-pointer group relative" style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="flex justify-between mt-2 text-[8px] text-white/30 font-bold">
              <span>Dec</span><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span>
            </div>
          </div>
        </div>

        {/* Right Side: History List */}
        <div className="flex-1 flex flex-col bg-[#1E293B] rounded-2xl border border-white/5 p-5 shadow-lg overflow-hidden">
          <div className="text-white/60 text-[10px] font-bold tracking-widest mb-4">REVENUE HISTORY</div>
          <div className="flex-1 overflow-y-auto space-y-2 pr-2">
            {history.map((h, i) => (
              <div key={i} className="flex flex-col p-4 rounded-xl bg-[#0F172A] border border-white/5 animate-slideUpFadeIn hover:border-white/10 transition-colors cursor-pointer group" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[14px] ${h.status === 'Paid' ? 'bg-green/10 text-green' : 'bg-accent-amber/10 text-accent-amber'}`}>
                      {h.status === 'Paid' ? '✓' : '⌛'}
                    </div>
                    <div>
                      <div className="text-white text-[13px] font-bold group-hover:text-blue transition-colors">{h.month}</div>
                      <div className="text-white/40 text-[10px] font-medium">{h.trips} trips completed</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-[14px] font-bold">{h.rev}</div>
                    <div className={`text-[10px] font-bold uppercase tracking-wider ${h.status === 'Paid' ? 'text-green' : 'text-accent-amber'}`}>
                      {h.status}
                    </div>
                  </div>
                </div>
                
                {/* Breakdown preview */}
                <div className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg border border-white/5 group-hover:bg-white/10 transition-colors">
                  <div className="text-[10px] text-white/50">Transferred: {h.date}</div>
                  <button className="text-[10px] font-bold text-blue flex items-center gap-1">
                    📄 Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
