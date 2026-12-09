/* Screen 5: My Trips */
export default function Screen5Trips() {
  const trips = [
    { date: "Today", route: "L14", driver: "Ahmed K.", schedDep: "08:00", actDep: "08:00", schedArr: "08:45", actArr: "08:45", pax: 22, rev: "3,200", status: "completed" },
    { date: "Today", route: "L07", driver: "Sara M.", schedDep: "08:15", actDep: "08:20", schedArr: "09:05", actArr: "09:12", pax: 48, rev: "4,500", status: "delayed-minor" },
    { date: "Today", route: "L22", driver: "Karim B.", schedDep: "08:30", actDep: "08:50", schedArr: "09:15", actArr: "09:40", pax: 35, rev: "3,800", status: "delayed-major" },
    { date: "Yesterday", route: "L14", driver: "Ahmed K.", schedDep: "17:00", actDep: "17:00", schedArr: "17:45", actArr: "17:48", pax: 28, rev: "3,200", status: "completed" },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      <div className="px-8 pt-6 pb-4 flex items-center justify-between">
        <div>
          <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">OPERATIONS</div>
          <div className="text-white text-2xl font-extrabold">My Trips</div>
        </div>
        <div className="flex gap-2">
          <button className="bg-[#1E293B] text-white/70 text-[10px] font-bold px-3 py-1.5 rounded border border-white/10 flex items-center gap-1">Route ▼</button>
          <button className="bg-[#1E293B] text-white/70 text-[10px] font-bold px-3 py-1.5 rounded border border-white/10 flex items-center gap-1">Driver ▼</button>
          <button className="bg-[#1E293B] text-white/70 text-[10px] font-bold px-3 py-1.5 rounded border border-white/10 flex items-center gap-1">Month ▼</button>
        </div>
      </div>

      <div className="px-8 mb-2">
        <div className="grid grid-cols-12 gap-4 px-4 text-[9px] text-white/40 font-bold uppercase tracking-wider">
          <div className="col-span-2">Date / Route</div>
          <div className="col-span-2">Driver</div>
          <div className="col-span-3">Departure (Sched/Act)</div>
          <div className="col-span-3">Arrival (Sched/Act)</div>
          <div className="col-span-1 text-center">Pax</div>
          <div className="col-span-1 text-right">Revenue</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-2">
        {trips.map((t, i) => {
          let statusColor = "bg-green/20 border-green/30 text-green"; // completed on time
          let indicator = "bg-green";
          if (t.status === "delayed-minor") {
            statusColor = "bg-primary-orange/20 border-primary-orange/30 text-primary-orange";
            indicator = "bg-primary-orange";
          } else if (t.status === "delayed-major") {
            statusColor = "bg-primary-red/20 border-primary-red/30 text-primary-red";
            indicator = "bg-primary-red";
          }

          return (
            <div key={i} className={`grid grid-cols-12 gap-4 items-center p-3.5 rounded-xl border animate-slideUpFadeIn transition-colors ${statusColor}`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="col-span-2 flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${indicator}`} />
                <div>
                  <div className="text-[12px] font-bold text-white">{t.date}</div>
                  <div className="text-[10px] text-white/60">Route {t.route}</div>
                </div>
              </div>
              
              <div className="col-span-2 text-[11px] text-white font-medium">
                {t.driver}
              </div>

              <div className="col-span-3 flex items-center gap-2 text-[11px]">
                <span className="text-white/40">{t.schedDep}</span>
                <span className="text-white/20">/</span>
                <span className={`font-bold ${t.schedDep !== t.actDep ? (t.status === 'delayed-minor' ? 'text-primary-orange' : 'text-primary-red') : 'text-white'}`}>{t.actDep}</span>
              </div>

              <div className="col-span-3 flex items-center gap-2 text-[11px]">
                <span className="text-white/40">{t.schedArr}</span>
                <span className="text-white/20">/</span>
                <span className={`font-bold ${t.schedArr !== t.actArr ? (t.status === 'delayed-minor' ? 'text-primary-orange' : 'text-primary-red') : 'text-white'}`}>{t.actArr}</span>
              </div>
              
              <div className="col-span-1 text-center text-[12px] text-white font-bold">
                {t.pax}
              </div>

              <div className="col-span-1 text-right text-[12px] font-bold text-green">
                {t.rev}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
