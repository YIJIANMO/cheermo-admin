import Head from 'next/head';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FaBox, FaNewspaper, FaGlobe, FaChevronRight, FaCheckCircle, FaDatabase } from 'react-icons/fa';

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, news: 0, configs: 7 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const pRes = await fetch('/api/products/smart');
        const pJson = await pRes.json();
        if (pJson.success) setStats(prev => ({ ...prev, products: pJson.data?.length || 0 }));
      } catch (e) {}
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-[#1D1D1F] font-sans selection:bg-[#0071E3] selection:text-white">
      <Head>
        <title>控制台 | Cheermo Intelligence</title>
        <style>{`
          .apple-card {
            background: #FFFFFF;
            border: 1px solid rgba(0, 0, 0, 0.03);
            box-shadow: 0 2px 4px rgba(0,0,0,0.01);
            transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .apple-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 30px 60px rgba(0,0,0,0.05);
            border-color: rgba(0, 113, 227, 0.15);
          }
          .no-scrollbar::-webkit-scrollbar { display: none; }
        `}</style>
      </Head>

      <Sidebar />

      <div className="flex-1 flex flex-col h-screen overflow-y-auto no-scrollbar">
        <Navbar />

        <main className="flex-1 p-8 md:p-14 max-w-7xl mx-auto w-full">
          {/* 1. 顶部标题区 - 增加垂直间距 */}
          <div className="mb-16 text-start">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <h1 className="text-4xl font-black tracking-tight text-[#1D1D1F] mb-2 uppercase">Console</h1>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.4em] opacity-80">Global Logistics & Content Management</p>
            </motion.div>
          </div>

          {/* 2. 核心数据指标 - 采用 10:10 的大间距比例 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-14">
            {[
              { label: '在线产品总数', val: stats.products, icon: <FaBox />, color: 'bg-[#0071E3]', link: '/products' },
              { label: '品牌资讯发布', val: stats.news, icon: <FaNewspaper />, color: 'bg-[#1D1D1F]', link: '/news' },
              { label: '多语言分发点', val: stats.configs, icon: <FaGlobe />, color: 'bg-[#5856D6]', link: '/nav-menu' }
            ].map((card, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.1, duration: 0.8 }}
                className="apple-card p-12 rounded-[3rem] relative group cursor-pointer"
              >
                <div className={`w-14 h-14 ${card.color} text-white rounded-[1.25rem] flex items-center justify-center mb-12 shadow-sm transition-all duration-500 group-hover:rotate-[5deg] group-hover:scale-110`}>
                  {card.icon}
                </div>
                <div className="flex justify-between items-end">
                   <div>
                     <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">{card.label}</p>
                     <p className="text-5xl font-black tracking-tighter text-[#1D1D1F] leading-none">{card.val}</p>
                   </div>
                   <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-300 group-hover:bg-[#0071E3] group-hover:text-white transition-all duration-500">
                     <FaChevronRight size={12} />
                   </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* 3. 系统健康状态栏 - 横向贯穿布局 */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.4, duration: 0.8 }}
            className="apple-card rounded-[3.5rem] p-12 bg-gradient-to-br from-white to-[#F9F9FB]"
          >
             <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                <div className="text-start flex-1">
                   <div className="flex items-center gap-3 text-[#0071E3] mb-8">
                      <FaCheckCircle className="text-2xl" /> 
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] py-1 px-3 bg-blue-50 rounded-full">System Engine</span>
                   </div>
                   <h3 className="text-3xl font-black mb-5 text-[#1D1D1F] uppercase tracking-tight">数据同步中心</h3>
                   <p className="text-zinc-500 text-base font-medium leading-relaxed max-w-2xl">
                      Cheermo 核心数据库已通过 <span className="text-[#1D1D1F] font-bold">复合索引 (Compound Index)</span> 架构重组。
                      目前 7 国语言的站点配置与产品档案已实现全量实时同步。
                   </p>
                </div>

                <div className="flex flex-col items-center gap-5 px-16 py-10 bg-[#F5F5F7] rounded-[3rem] min-w-[280px] border border-black/[0.03]">
                   <div className="text-center">
                      <div className="flex items-baseline gap-1 justify-center">
                        <p className="text-5xl font-black text-[#1D1D1F] tracking-tighter">2</p>
                        <p className="text-xl font-black text-[#1D1D1F]">ms</p>
                      </div>
                      <p className="text-[10px] font-black uppercase text-zinc-400 mt-2 tracking-widest">Global Latency</p>
                   </div>
                   <div className="h-[1px] w-full bg-zinc-200"></div>
                   <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 bg-[#34C759] rounded-full animate-pulse shadow-[0_0_10px_rgba(52,199,89,0.4)]"></div>
                      <span className="text-[11px] font-black uppercase tracking-tight text-[#1D1D1F]">Cloud Node Active</span>
                   </div>
                </div>
             </div>
          </motion.div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
