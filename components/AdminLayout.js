import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaBox, FaNewspaper, FaHome, FaCog, FaSignOutAlt, FaChevronRight, FaEnvelope, FaImages, FaSearch } from 'react-icons/fa';

export default function AdminLayout({ children }) {
  const router = useRouter();
  
  const menuItems = [
    { name: '数据大盘', icon: <FaHome />, path: '/' },
    { name: '产品管理', icon: <FaBox />, path: '/products' },
    { name: '新闻动态', icon: <FaNewspaper />, path: '/news' },
    { name: '客户留言', icon: <FaEnvelope />, path: '/inquiries' },
    { name: '媒体图库', icon: <FaImages />, path: '/media' },
    { name: '页面装修', icon: <FaCog />, path: '/settings' },
    { name: 'SEO 优化', icon: <FaSearch />, path: '/seo' },
  ];

  const currentPage = menuItems.find(i => (i.path !== '/' && router.pathname.startsWith(i.path)))?.name || '概览';

  const handleLogout = async () => {
    await fetch('/api/auth/logout');
    router.push('/login');
  };

  return (
    <div className="flex h-screen bg-[#F5F5F7] font-sans text-zinc-900 overflow-hidden">
      <aside className="w-72 bg-zinc-950 text-zinc-400 flex flex-col shadow-2xl z-30">
        <div className="h-24 flex items-center px-10 border-b border-zinc-900/50">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-900/40"><FaCog className="animate-spin-slow" /></div>
             <h1 className="text-lg font-black text-white tracking-[0.1em]">CHEERMO<span className="text-blue-500 ml-1">OS</span></h1>
          </div>
        </div>

        <nav className="flex-1 px-6 py-10 space-y-3 overflow-y-auto no-scrollbar">
          <p className="px-4 text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-6">主控台</p>
          {menuItems.map((item) => {
            const isActive = router.pathname === item.path || (item.path !== '/' && router.pathname.startsWith(item.path));
            return (
              <Link key={item.name} href={item.path} 
                    className={`group flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-500 font-bold tracking-wide text-xs
                    ${isActive ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40 translate-x-1' : 'hover:bg-zinc-900 hover:text-white hover:translate-x-1'}`}>
                <div className="flex items-center gap-4">
                  <span className={`text-lg transition-transform duration-500 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>{item.icon}</span>
                  {item.name}
                </div>
                {isActive && <FaChevronRight className="text-[10px] opacity-50" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-8 border-t border-zinc-900/50 bg-zinc-950/50">
           <button onClick={handleLogout} className="w-full flex items-center gap-4 text-xs font-bold tracking-widest text-zinc-500 hover:text-red-500 transition-all duration-300 group">
              <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center group-hover:bg-red-500/10 transition-all"><FaSignOutAlt className="text-lg" /></div>
              安全退出
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-24 bg-white/80 backdrop-blur-xl border-b border-zinc-200 flex items-center justify-between px-12 flex-shrink-0 z-20">
           <div>
              <h2 className="text-xl font-black text-zinc-900 tracking-tight">{currentPage}</h2>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
                 节点: <span className="text-emerald-500">Debian 13 (Private Server)</span>
              </p>
           </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-8 md:p-12 no-scrollbar bg-[#F5F5F7]">
           <div className="max-w-[1600px] mx-auto">{children}</div>
        </div>
      </main>
      <style jsx global>{`@keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .animate-spin-slow { animation: spin-slow 8s linear infinite; }`}</style>
    </div>
  );
}
