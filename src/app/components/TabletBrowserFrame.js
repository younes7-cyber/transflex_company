export default function TabletBrowserFrame({ children }) {
  return (
    <div className="relative shadow-2xl rounded-[32px]" style={{ width: 640, height: 440 }}>
      {/* Outer shell (Tablet Bezel) */}
      <div
        className="absolute inset-0 rounded-[32px] border-8 border-gray-200"
        style={{ background: "#111827" }}
      />
      {/* Camera dot (tablet) */}
      <div
        className="absolute rounded-full"
        style={{
          left: 320 - 4,
          top: 12,
          width: 8,
          height: 8,
          background: "#1F2937",
        }}
      />
      
      {/* Screen area */}
      <div
        className="absolute overflow-hidden rounded-[16px] flex flex-col"
        style={{
          left: 16,
          top: 24,
          right: 16,
          bottom: 24,
          background: "#fff",
        }}
      >
        {/* Chrome Browser Header */}
        <div className="h-10 bg-[#DEE1E6] flex items-center px-3 gap-3 border-b border-gray-300">
          {/* MacOS/Window controls */}
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
          </div>
          
          {/* Browser Tab */}
          <div className="flex-1 flex items-end h-full pt-2 max-w-[200px]">
          </div>
          
          {/* URL Bar */}
          <div className="flex-1 max-w-[240px] bg-white h-6 rounded-full flex items-center px-3 gap-2 shadow-sm border border-gray-200">
            <span className="text-[8px]">🔒</span>
            <span className="text-[9px] text-gray-500 font-medium">partners.transflex.dz</span>
          </div>
          
          <div className="flex-1" /> {/* Spacer */}
        </div>
        
        {/* Browser Viewport (The App) */}
        <div className="flex-1 relative overflow-hidden bg-[#0F172A]">
          {children}
        </div>
      </div>
      
      {/* Buttons (Tablet Volume/Power) */}
      <div
        className="absolute rounded-sm"
        style={{
          left: -4,
          top: 60,
          width: 4,
          height: 40,
          background: "#D1D5DB",
        }}
      />
      <div
        className="absolute rounded-sm"
        style={{
          left: -4,
          top: 110,
          width: 4,
          height: 40,
          background: "#D1D5DB",
        }}
      />
      <div
        className="absolute rounded-sm"
        style={{
          top: -4,
          right: 80,
          width: 50,
          height: 4,
          background: "#D1D5DB",
        }}
      />
    </div>
  );
}
