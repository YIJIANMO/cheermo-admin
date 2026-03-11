import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaChartLine, FaBox, FaNewspaper, FaInbox, FaCog, FaSignOutAlt, FaServer, FaThLarge, FaBuilding, FaSitemap } from 'react-icons/fa';

export default function Sidebar() {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);
  const [dbStatus, setDbStatus] = useState('connecting');

  useEffect(() => {
    const checkStatus = () => {
      Promise.all([
        fetch('/api/messages/smart').then(res => res.json()).catch(() => ({})),
        fetch('/api/status').then(res => res.json()).catch(() => ({}))
      ]).then(([msg, status]) => {
        if (msg.success) setUnreadCount(msg.unreadCount);
        setDbStatus(status.connected ? 'connected' : 'error');
      }).catch(() => setDbStatus('error'));
    };
    checkStatus();
    const timer = setInterval(checkStatus, 30000); // 每30秒同步一次状态
    return () => clearInterval(timer);
  }, [router.pathname]);

  const navItems = [
    { name: '概览大盘', path: '/', icon: <FaChartLine /> },
    { name: '首页模块', path: '/home-blocks', icon: <FaThLarge /> },
    { name: '导航管理', path: '/nav-menu', icon: <FaSitemap /> },
    { name: '商品管理', path: '/products', icon: <FaBox /> },
    { name: '品牌单页', path: '/brand-pages', icon: <FaBuilding /> },
    { name: '资讯中心', path: '/news', icon: <FaNewspaper /> },
    { name: '客户留言', path: '/messages', icon: <FaInbox />, badge: unreadCount },
    { name: '全局设置', path: '/settings', icon: <FaCog /> }
  ];

  return (
    <div className="w-52 bg-white/90 backdrop-blur-xl border-r border-zinc-100 flex flex-col h-screen sticky top-0 z-[100] text-sm">
      <div className="p-6 pb-4">
        <Link href="/" className="text-xl font-black tracking-tighter text-zinc-900 block hover:opacity-80 transition-all">
          Cheermo<span className="text-blue-600">OS</span>
        </Link>
      </div>
      
      <nav className="flex-1 px-2.5 space-y-0.5">
        {navItems.map(item => {
          const isActive = router.pathname === item.path || (item.path !== '/' && router.pathname.startsWith(item.path));
          return (
            <Link key={item.path} href={item.path} className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold transition-all ${isActive ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-zinc-500 hover:bg-zinc-100'}`}>
              <div className="flex items-center gap-3 text-[13px]">{item.icon} {item.name}</div>
              {item.badge > 0 && <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white'}`}>{item.badge}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 space-y-3">
        <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] font-black text-zinc-400 uppercase tracking-wider"><FaServer /> 集群状态</div>
          <div className="flex items-center">
            {dbStatus === 'connected' ? (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
            ) : (
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </div>
        </div>
        <button onClick={async () => { await fetch('/api/auth/logout'); window.location.href = '/login'; }} className="w-full flex justify-center items-center gap-2 py-2.5 text-[12px] text-zinc-400 font-bold hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
          <FaSignOutAlt /> 退出管理系统
        </button>
      </div>
    </div>
  );
}
