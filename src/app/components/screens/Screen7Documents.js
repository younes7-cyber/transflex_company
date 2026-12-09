/* Screen 7: My Documents */
export default function Screen7Documents() {
  const documents = [
    { name: "Transport Card", vehicle: "TF-2847", status: "Valid", exp: "Oct 15, 2026", color: "green" },
    { name: "Vehicle Authorization", vehicle: "TF-1523", status: "Expires Soon (30d)", exp: "Jul 01, 2026", color: "accent-amber" },
    { name: "Insurance", vehicle: "TF-9012", status: "Critical (7d)", exp: "Jun 08, 2026", color: "primary-red" },
    { name: "Technical Inspection", vehicle: "TF-3091", status: "Valid", exp: "Jan 22, 2027", color: "green" },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      <div className="px-8 pt-6 pb-4 flex items-center justify-between">
        <div>
          <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">COMPLIANCE</div>
          <div className="text-white text-2xl font-extrabold flex items-center gap-3">
            My Documents
            <span className="text-[10px] bg-primary-red/20 text-primary-red px-2 py-1 rounded-md flex items-center gap-1">
              <span className="animate-pulse-dot w-1.5 h-1.5 rounded-full bg-primary-red inline-block" /> 1 CRITICAL
            </span>
          </div>
        </div>
        <button className="bg-blue/10 text-blue text-[11px] font-bold px-5 py-2.5 rounded-lg border border-blue/20 hover:bg-blue/20 transition-colors flex items-center gap-2">
          <span>⬆️</span> Upload Document
        </button>
      </div>

      <div className="px-8 mb-4">
        <div className="bg-primary-red/10 border border-primary-red/30 p-4 rounded-xl flex items-center gap-4 shadow-lg animate-slideUpFadeIn">
          <div className="w-10 h-10 rounded-full bg-primary-red/20 flex items-center justify-center text-[18px]">⚠</div>
          <div className="flex-1">
            <div className="text-primary-red text-[12px] font-bold">Action Required: Insurance expiring for TF-9012</div>
            <div className="text-primary-red/70 text-[10px]">If not updated in 7 days, the vehicle will be automatically suspended from all routes.</div>
          </div>
          <button className="bg-primary-red text-white text-[10px] font-bold px-4 py-2 rounded-lg hover:bg-primary-red/90 transition-colors">
            Update Now
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-3">
        {documents.map((d, i) => (
          <div key={i} className={`flex items-center justify-between p-4 rounded-xl border animate-slideUpFadeIn bg-[#1E293B] border-white/5 hover:border-${d.color}/50 transition-colors`} style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg bg-${d.color}/10 flex items-center justify-center text-[20px] text-${d.color}`}>
                📄
              </div>
              <div>
                <div className="text-[14px] text-white font-bold mb-0.5">{d.name}</div>
                <div className="text-[11px] text-white/50">Linked to: <span className="font-bold text-white/80">{d.vehicle}</span></div>
              </div>
            </div>
            
            <div className="flex items-center gap-8">
              <div className="text-right">
                <div className="text-[10px] text-white/40 font-bold mb-1">EXPIRATION DATE</div>
                <div className="text-[13px] text-white font-medium">{d.exp}</div>
              </div>
              <div className={`text-[10px] font-bold px-3 py-1.5 rounded w-[120px] text-center bg-${d.color}/10 text-${d.color}`}>
                {d.status}
              </div>
              <button className="text-white/40 hover:text-white transition-colors text-[20px]">
                ⋮
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
