/* Screen 8: TransFlex Intelligence */
export default function Screen8Intelligence() {
  return (
    <div className="w-full h-full flex flex-col bg-[#0F172A] relative overflow-hidden">
      {/* Blurred Background Mockup */}
      <div className="absolute inset-0 p-8 grid grid-cols-2 gap-6 opacity-30 filter blur-sm pointer-events-none">
        <div className="bg-[#1E293B] rounded-2xl border border-white/10 p-6">
          <div className="w-32 h-4 bg-white/20 rounded mb-6" />
          <div className="w-full h-32 bg-blue/20 rounded-lg mb-4" />
          <div className="w-full h-4 bg-white/10 rounded mb-2" />
          <div className="w-3/4 h-4 bg-white/10 rounded" />
        </div>
        <div className="bg-[#1E293B] rounded-2xl border border-white/10 p-6">
          <div className="w-40 h-4 bg-white/20 rounded mb-6" />
          <div className="w-full h-12 bg-green/20 rounded-lg mb-4" />
          <div className="w-full h-12 bg-primary-orange/20 rounded-lg mb-4" />
          <div className="w-full h-12 bg-primary-red/20 rounded-lg" />
        </div>
        <div className="col-span-2 bg-[#1E293B] rounded-2xl border border-white/10 p-6 h-48">
          <div className="w-48 h-4 bg-white/20 rounded mb-6" />
          <div className="w-full h-full bg-gradient-to-t from-white/10 to-transparent" />
        </div>
      </div>

      {/* Foreground Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/40 animate-slideUpFadeIn">
        <div className="bg-[#1E293B]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md w-full text-center shadow-[0_0_50px_rgba(227,0,15,0.15)]">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-red to-primary-orange mx-auto flex items-center justify-center text-white text-[28px] mb-4 shadow-lg animate-float">
            🧠
          </div>
          <h2 className="text-2xl text-white font-extrabold tracking-tight mb-2">TransFlex Intelligence</h2>
          <p className="text-[13px] text-white/60 leading-relaxed mb-6">
            Unlock premium data analytics to scale your fleet. Get access to AI-driven route optimization, demand forecasting, and certified bank reports.
          </p>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6 text-left space-y-3">
            <div className="flex items-center gap-3 text-[12px] text-white">
              <span className="text-green text-[14px]">✓</span> Route Profitability Analytics
            </div>
            <div className="flex items-center gap-3 text-[12px] text-white">
              <span className="text-green text-[14px]">✓</span> Fleet Maintenance Optimization
            </div>
            <div className="flex items-center gap-3 text-[12px] text-white">
              <span className="text-green text-[14px]">✓</span> Certified PDF Bank Reports
            </div>
          </div>

          <div className="flex items-center justify-between mb-6 px-2">
            <div className="text-left">
              <div className="text-[10px] text-white/40 font-bold tracking-widest">MONTHLY SUBSCRIPTION</div>
              <div className="text-xl text-white font-black">4,500 <span className="text-[12px] text-white/60 font-medium">DZD/mo</span></div>
            </div>
            <button className="bg-white text-primary-red text-[13px] font-bold px-6 py-3 rounded-xl shadow-xl hover:scale-105 transition-transform">
              Subscribe Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
