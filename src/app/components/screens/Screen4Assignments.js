/* Screen 4: Assignments */
export default function Screen4Assignments() {
  const assignments = [
    { id: "PRO-992", route: "L14 - City Center", dist: "18 km", schedule: "06:00 - 18:00", freq: "Every 30 min", req: "Minibus (25+ seats)", pay: "3,200 DZD" },
    { id: "PRO-994", route: "L07 - University Hub", dist: "24 km", schedule: "07:00 - 19:00", freq: "Every 45 min", req: "Standard Bus (45+ seats)", pay: "4,500 DZD" },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      <div className="px-8 pt-6 pb-4">
        <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">OPPORTUNITIES</div>
        <div className="text-white text-2xl font-extrabold flex items-center gap-3">
          Route Assignments
          <span className="text-[10px] bg-primary-orange/20 text-primary-orange px-2 py-1 rounded-md">2 NEW</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 flex gap-4">
        {assignments.map((a, i) => (
          <div key={i} className="flex-1 flex flex-col bg-[#1E293B] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-slideUpFadeIn hover:border-white/20 transition-all" style={{ animationDelay: `${i * 0.15}s` }}>
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-red/20 to-transparent p-4 border-b border-white/5">
              <div className="text-[10px] text-primary-red font-bold tracking-widest mb-1">{a.id}</div>
              <div className="text-white text-lg font-bold">{a.route}</div>
            </div>
            
            {/* Details */}
            <div className="p-4 space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[9px] text-white/40 font-bold mb-1">DISTANCE</div>
                  <div className="text-[13px] text-white font-medium">{a.dist}</div>
                </div>
                <div>
                  <div className="text-[9px] text-white/40 font-bold mb-1">SCHEDULE</div>
                  <div className="text-[13px] text-white font-medium">{a.schedule}</div>
                </div>
                <div>
                  <div className="text-[9px] text-white/40 font-bold mb-1">FREQUENCY</div>
                  <div className="text-[13px] text-white font-medium">{a.freq}</div>
                </div>
                <div>
                  <div className="text-[9px] text-white/40 font-bold mb-1">REQUIRED VEHICLE</div>
                  <div className="text-[13px] text-white font-medium">{a.req}</div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/5">
                <div className="text-[9px] text-white/40 font-bold mb-1">PAYMENT PER TRIP</div>
                <div className="text-2xl text-green font-extrabold">{a.pay}</div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-black/20 flex gap-3">
              <button className="flex-1 bg-green text-white text-[12px] font-bold py-3 rounded-lg shadow-lg hover:bg-green/90 transition-colors">
                Accept Route
              </button>
              <button className="flex-1 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 text-[12px] font-bold py-3 rounded-lg border border-white/10 transition-colors">
                Refuse
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
