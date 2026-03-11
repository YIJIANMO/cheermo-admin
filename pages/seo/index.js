import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { FaSave, FaSearch, FaSitemap, FaRobot, FaGoogle } from 'react-icons/fa';

export default function SEOManager() {
  const [lang, setLang] = useState('1');
  const [formData, setFormData] = useState({
    siteTitle: '', metaDesc: '', keywords: '', gaId: '', robotsTxt: 'User-agent: *\nAllow: /'
  });
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ products: 0, news: 0 });

  const languages = [
    { id: '1', label: '中文' }, { id: '2', label: 'EN' }, { id: '3', label: 'RU' },
    { id: '4', label: 'ES' }, { id: '5', label: 'TR' }, { id: '6', label: 'AR' }, { id: '7', label: 'JA' }
  ];

  // 拉取当前语言的 SEO 配置，以及计算将被写入 Sitemap 的链接数量
  useEffect(() => {
    // 1. 获取 SEO 配置 (复用我们的万能 API)
    fetch(`/api/config?moduleName=GlobalSEO&lang=${lang}`)
      .then(res => res.json())
      .then(res => {
        if (res.data && res.data.data) {
          setFormData(res.data.data);
        } else {
          setFormData({ siteTitle: '', metaDesc: '', keywords: '', gaId: '', robotsTxt: 'User-agent: *\nAllow: /' });
        }
      });

    // 2. 获取统计数据用于 Sitemap 预览
    Promise.all([
      fetch(`/api/products?lang=${lang}`).then(res => res.json()),
      fetch(`/api/news?lang=${lang}`).then(res => res.json())
    ]).then(([prodRes, newsRes]) => {
      setStats({
        products: prodRes.data?.length || 0,
        news: newsRes.data?.length || 0
      });
    });
  }, [lang]);

  const handleSave = async () => {
    setLoading(true);
    await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleName: 'GlobalSEO', language: lang, data: formData })
    });
    setLoading(false);
    alert('SEO 配置已保存！前端 TDK (Title, Desc, Keywords) 将实时更新。');
  };

  return (
    <AdminLayout>
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-10 gap-6">
        <div className="flex bg-white p-1.5 rounded-2xl border border-zinc-100 shadow-sm overflow-x-auto w-full xl:w-auto no-scrollbar">
          {languages.map((l) => (
            <button key={l.id} onClick={() => setLang(l.id)}
              className={`flex-shrink-0 px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300
              ${lang === l.id ? 'bg-zinc-950 text-white shadow-xl' : 'text-zinc-400 hover:text-zinc-600'}`}>
              {l.label}
            </button>
          ))}
        </div>
        <button onClick={handleSave} disabled={loading} className="flex-shrink-0 bg-blue-600 text-white px-8 py-4 rounded-full text-xs font-black tracking-widest flex items-center gap-3 hover:bg-blue-700 shadow-lg transition-all active:scale-95 disabled:opacity-50">
          {loading ? '正在同步...' : <><FaSave /> 保存 SEO 配置</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-20">
        <div className="lg:col-span-8 space-y-10">
          {/* 核心 SEO 面板 */}
          <section className="bg-white p-10 md:p-12 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-b border-zinc-50 pb-6 flex items-center gap-3">
              <FaSearch /> 全局 TDK 搜索引擎优化
            </h3>
            
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">网站全局标题后缀 (Title Suffix)</label>
              <input type="text" placeholder="例如: Cheermo | Premium Window Films" value={formData.siteTitle} onChange={(e)=>setFormData({...formData, siteTitle: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">全局 Meta 关键词 (Keywords，用英文逗号分隔)</label>
              <input type="text" placeholder="例如: window film, car wrap, PPF, nano ceramic" value={formData.keywords} onChange={(e)=>setFormData({...formData, keywords: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">全局 Meta 描述 (Description)</label>
              <textarea rows="4" placeholder="向 Google 提供一段极具吸引力的企业描述..." value={formData.metaDesc} onChange={(e)=>setFormData({...formData, metaDesc: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600 resize-none" />
              <p className="text-[9px] text-zinc-400 font-bold tracking-widest text-right mt-2">{formData.metaDesc?.length || 0} / 160 字符 (建议)</p>
            </div>
          </section>

          {/* 高级追踪与爬虫规则 */}
          <section className="bg-white p-10 md:p-12 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900 border-b border-zinc-50 pb-6 flex items-center gap-3">
              <FaRobot /> 追踪分析与爬虫规则 (Robots)
            </h3>
            
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1 flex items-center gap-2">
                 <FaGoogle className="text-blue-500" /> Google Analytics 测量 ID (选填)
              </label>
              <input type="text" placeholder="例如: G-XXXXXXXXXX" value={formData.gaId} onChange={(e)=>setFormData({...formData, gaId: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600 font-mono" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">Robots.txt 规则配置</label>
              <textarea rows="5" value={formData.robotsTxt} onChange={(e)=>setFormData({...formData, robotsTxt: e.target.value})} className="w-full bg-zinc-950 text-zinc-300 border-none rounded-2xl p-5 text-sm font-mono outline-none focus:ring-2 focus:ring-blue-600 resize-none" />
            </div>
          </section>
        </div>

        {/* 右侧：Sitemap 站点地图状态栏 */}
        <div className="lg:col-span-4 space-y-10">
          <section className="bg-zinc-950 p-10 rounded-[3rem] shadow-2xl text-white">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-3">
                 <FaSitemap /> Sitemap 实时状态
               </h3>
               <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
            
            <p className="text-xs font-medium text-zinc-400 leading-relaxed mb-8">
               前端服务将基于以下最新的数据总量，为您自动生成动态的 <code className="text-emerald-400 bg-zinc-900 px-2 py-1 rounded">sitemap.xml</code> 供 Google 抓取。
            </p>

            <div className="space-y-4">
               <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-zinc-300 tracking-widest">静态主页面</span>
                  <span className="text-lg font-black text-white">4</span>
               </div>
               <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-zinc-300 tracking-widest">产品详情页 (Products)</span>
                  <span className="text-lg font-black text-white">{stats.products}</span>
               </div>
               <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-zinc-300 tracking-widest">新闻动态页 (News)</span>
                  <span className="text-lg font-black text-white">{stats.news}</span>
               </div>
            </div>

            <div className="mt-8 pt-8 border-t border-zinc-800">
               <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 text-center">
                  预计自动生成 URL 总数: <span className="text-emerald-400 text-xl ml-2">{4 + stats.products + stats.news}</span>
               </div>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
