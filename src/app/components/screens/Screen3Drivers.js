/* Screen 3: My Drivers */
export default function Screen3Drivers() {
  const drivers = [
    { name: "Ahmed K.", phone: "+213 555 1234", license: "LIC-882910", exp: "Oct 2028", vehicle: "TF-2847", trips: 142 },
    { name: "Sara M.", phone: "+213 555 5678", license: "LIC-441239", exp: "Dec 2027", vehicle: "TF-1523", trips: 118 },
    { name: "Karim B.", phone: "+213 555 9012", license: "LIC-993021", exp: "Aug 2026", vehicle: "TF-3091", trips: 156 },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      <div className="px-8 pt-6 pb-4 flex items-center justify-between">
        <div>
          <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">PERSONNEL</div>
          <div className="text-white text-2xl font-extrabold">My Drivers</div>
        </div>
        <button className="bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold px-5 py-2.5 rounded-lg border border-white/20 transition-colors">
          + Add Driver
        </button>
      </div>

      <div className="px-8 mb-2">
        <div className="grid grid-cols-12 gap-4 px-4 text-[9px] text-white/40 font-bold uppercase tracking-wider">
          <div className="col-span-3">Driver Name</div>
          <div className="col-span-3">License Info</div>
          <div className="col-span-3">Assigned Vehicle</div>
          <div className="col-span-1 text-center">Trips</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-2">
        {drivers.map((d, i) => (
          <div key={i} className="grid grid-cols-12 gap-4 items-center p-3.5 rounded-xl bg-[#1E293B] border border-white/5 animate-slideUpFadeIn hover:border-white/10" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="col-span-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[12px] font-bold text-white">
                {d.name.charAt(0)}
              </div>
              <div>
                <div className="text-[13px] text-white font-bold">{d.name}</div>
                <div className="text-[10px] text-white/50">📞 {d.phone}</div>
              </div>
            </div>
            
            <div className="col-span-3">
              <div className="text-[11px] text-white font-mono">{d.license}</div>
              <div className="text-[9px] text-white/40">Exp: {d.exp}</div>
            </div>
            
            <div className="col-span-3 flex items-center gap-2">
              <span className="bg-white/10 px-2 py-1 rounded text-[10px] text-white font-bold">{d.vehicle}</span>
            </div>
            
            <div className="col-span-1 text-center">
              <div className="text-[14px] text-blue font-extrabold">{d.trips}</div>
            </div>
            
            <div className="col-span-2 flex items-center justify-end gap-3">
              <button className="text-[10px] text-primary-orange font-bold underline decoration-primary-orange/30">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
