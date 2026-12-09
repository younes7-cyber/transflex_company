"use client";

import Image from "next/image";

export default function Launcher({ fading }) {
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-white ${
        fading ? "animate-fadeOut" : ""
      }`}
    >
      <div className="animate-fadeInScale px-12 max-w-[400px] w-full">
        {/* We will assume image1.png exists or will be copied. 
            Using a standard img tag with standard sizing for safety. */}
        <img
          src="/assets/images/image1.png"
          alt="TransFlex Partner Logo"
          className="w-full h-auto"
        />
      </div>
    </div>
  );
}
