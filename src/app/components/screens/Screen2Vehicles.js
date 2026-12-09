/* Screen 2: My Vehicles */
export default function Screen2Vehicles() {
  const vehicles = [
    { plate: "TF-2847", type: "Minibus", cap: 28, driver: "Ahmed K.", status: "Assigned", km: "3,420" },
    { plate: "TF-1523", type: "Standard Bus", cap: 50, driver: "Sara M.", status: "Available", km: "2,100" },
    { plate: "TF-9012", type: "Minibus", cap: 24, driver: "Unassigned", status: "Maintenance", km: "0" },
    { plate: "TF-3091", type: "Coach", cap: 45, driver: "Karim B.", status: "Assigned", km: "4,850" },
  ];

  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A]">
      <div className="px-8 pt-6 pb-4 flex items-center justify-between">
        <div>
          <div className="text-white/40 text-[9px] font-bold tracking-widest mb-1">FLEET MANAGEMENT</div>
          <div className="text-white text-2xl font-extrabold">My Vehicles</div>
        </div>
        <button className="bg-primary-red text-white text-[11px] font-bold px-5 py-2.5 rounded-lg shadow-lg hover:bg-primary-red/90 transition-colors flex items-center gap-2">
          <span>+</span> Add Vehicle
        </button>
      </div>

      <div className="px-8 mb-2">
        <div className="grid grid-cols-12 gap-4 px-4 text-[9px] text-white/40 font-bold uppercase tracking-wider">
          <div className="col-span-3">Vehicle Info</div>
          <div className="col-span-2">Capacity</div>
          <div className="col-span-2">Driver</div>
          <div className="col-span-2">Distance (GPS)</div>
          <div className="col-span-3 text-right">Status / Actions</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-2">
        {vehicles.map((v, i) => (
          <div key={i} className="grid grid-cols-12 gap-4 items-center p-3.5 rounded-xl bg-[#1E293B] border border-white/5 animate-slideUpFadeIn hover:border-white/10" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="col-span-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-[18px]">🚌</div>
              <div>
                <div className="text-[13px] text-white font-bold">{v.plate}</div>
                <div className="text-[10px] text-white/50">{v.type}</div>
              </div>
            </div>
            
            <div className="col-span-2 text-[12px] text-white font-medium">
              {v.cap} seats
            </div>
            
            <div className="col-span-2 text-[11px] text-white/70">
              {v.driver}
            </div>

            <div className="col-span-2 text-[12px] text-blue font-bold">
              {v.km} km
            </div>
            
            <div className="col-span-3 flex items-center justify-end gap-3">
              <div className={`text-[9px] font-bold px-2 py-1 rounded ${v.status === 'Assigned' ? 'bg-green/10 text-green' : v.status === 'Available' ? 'bg-blue/10 text-blue' : 'bg-accent-amber/10 text-accent-amber'}`}>
                {v.status}
              </div>
              <button className="text-[18px] text-white/30 hover:text-white/60" title="Put in Maintenance">⚙️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
