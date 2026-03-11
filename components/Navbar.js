import React from 'react';
import { FaUserShield, FaServer } from 'react-icons/fa';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-8 py-4">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">System <span className="text-zinc-900">Online</span></span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">
            <FaServer className="text-blue-600"/> node-cluster-01
          </div>
          <div className="h-4 w-[1px] bg-zinc-100"></div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase text-zinc-900">Root Admin</span>
            <div className="w-7 h-7 bg-zinc-900 rounded-full flex items-center justify-center text-[10px] text-white font-black">CM</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
