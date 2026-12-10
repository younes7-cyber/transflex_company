"use client";

export default function Launcher({ fading }) {
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-dark-navy ${
        fading ? "animate-fadeOut" : ""
      }`}
    >
      <div className="animate-fadeInScale px-12 max-w-[400px] w-full">
        <img
          src="/assets/images/image1.png"
          alt="TransFlex Partner Logo"
          className="w-full h-auto"
        />
      </div>
    </div>
  );
}
