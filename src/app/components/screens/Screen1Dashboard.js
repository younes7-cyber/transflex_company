/* Screen 1: Dashboard */
export default function Screen1Dashboard() {
  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      {/* Header */}
      <div className="px-6 pt-5 pb-3">
        <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">DASHBOARD</div>
        <div className="text-white text-xl font-extrabold flex items-center justify-between">
          <span>Overview</span>
          <span className="text-[9px] bg-blue/20 text-blue px-3 py-1.5 rounded-full border border-blue/30">
            Last updated: Just now
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 flex gap-4">
        {/* Left Column (Stats) */}
        <div className="flex-[2] flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1E293B] border border-white/5 rounded-xl p-4 shadow-lg animate-slideUpFadeIn">
              <div className="text-[10px] text-white/50 font-bold mb-1">ACTIVE ROUTES</div>
              <div className="text-3xl text-white font-extrabold animate-count-pulse">14</div>
            </div>
            <div className="bg-[#1E293B] border border-white/5 rounded-xl p-4 shadow-lg animate-slideUpFadeIn" style={{ animationDelay: "0.1s" }}>
              <div className="text-[10px] text-white/50 font-bold mb-1">TRIPS THIS MONTH</div>
              <div className="text-3xl text-white font-extrabold animate-count-pulse" style={{ animationDelay: "0.3s" }}>384</div>
            </div>
          </div>
          
          {/* Revenue */}
          <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] border border-white/10 rounded-xl p-5 shadow-2xl animate-slideUpFadeIn relative overflow-hidden" style={{ animationDelay: "0.2s" }}>
            <div className="relative z-10">
              <div className="text-[10px] text-white/60 font-bold mb-2">MONTHLY REVENUE</div>
              <div className="text-4xl text-green font-black tracking-tight animate-count-pulse" style={{ animationDelay: "0.6s" }}>
                1,245,800 <span className="text-xl text-green/70">DZD</span>
              </div>
            </div>
            <div className="absolute -right-6 -bottom-6 text-[80px] opacity-5">💰</div>
          </div>
        </div>

        {/* Right Column (Alerts & Next Trip) */}
        <div className="flex-[3] flex flex-col gap-4">
          {/* Next Trip */}
          <div className="bg-[#1E293B] border border-blue/20 rounded-xl p-4 shadow-lg animate-slideUpFadeIn" style={{ animationDelay: "0.3s" }}>
            <div className="text-[10px] text-blue font-bold mb-3 tracking-widest">NEXT SCHEDULED TRIP</div>
            <div className="flex items-center gap-4 bg-white/5 p-3 rounded-lg border border-white/5">
              <div className="bg-blue w-10 h-10 rounded-full flex items-center justify-center text-white text-[16px] shadow-lg shadow-blue/30">🚌</div>
              <div className="flex-1">
                <div className="text-white text-[13px] font-bold">Route L07 — University Shuttle</div>
                <div className="text-white/60 text-[10px]">Vehicle TF-1523 • Driver: Sara M.</div>
              </div>
              <div className="text-right">
                <div className="text-white text-[14px] font-bold">14:30</div>
                <div className="text-white/40 text-[9px]">In 45 mins</div>
              </div>
            </div>
          </div>

          {/* Alerts */}
          <div className="flex-1 bg-[#1E293B] border border-white/5 rounded-xl p-4 shadow-lg animate-slideUpFadeIn flex flex-col" style={{ animationDelay: "0.4s" }}>
            <div className="text-[10px] text-primary-red font-bold mb-3 tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary-red animate-pulse-dot" /> ACTION REQUIRED
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 bg-primary-orange/10 border border-primary-orange/20 rounded-lg">
                <div className="flex items-center gap-2 text-primary-orange text-[10px] font-bold">
                  <span className="text-[12px]">📄</span> Document Expiring: Insurance (Vehicle TF-2847)
                </div>
                <span className="text-white/50 text-[9px]">In 7 days</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-accent-amber/10 border border-accent-amber/20 rounded-lg">
                <div className="flex items-center gap-2 text-accent-amber text-[10px] font-bold">
                  <span className="text-[12px]">🔧</span> Vehicle in Maintenance
                </div>
                <span className="text-white/50 text-[9px]">TF-9012</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
