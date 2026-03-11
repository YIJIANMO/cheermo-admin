import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Sidebar from '../../components/Sidebar';
import { 
  FaPlus, FaEdit, FaTrash, FaImage, FaArrowLeft, FaSpinner, 
  FaRobot, FaUpload, FaSearch, FaNewspaper, FaTags, FaRocket, FaGlobe, FaSave, FaCheckCircle
} from 'react-icons/fa';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const LANGUAGES = [
  { id: '1', code: 'ZH', bingCode: 'zh-Hans', name: '中文' }, 
  { id: '2', code: 'EN', bingCode: 'en', name: 'EN' }, 
  { id: '3', code: 'RU', bingCode: 'ru', name: 'RU' }, 
  { id: '4', code: 'ES', bingCode: 'es', name: 'ES' }, 
  { id: '5', code: 'AR', bingCode: 'ar', name: 'AR' }, 
  { id: '6', code: 'JA', bingCode: 'ja', name: 'JA' }, 
  { id: '7', code: 'TR', bingCode: 'tr', name: 'TR' }
];

const CATEGORIES = ["公司新闻", "行业趋势", "技术博客", "媒体报道", "活动资讯"];

const ImageUploader = ({ url, onUpload }) => {
  const [uploading, setUploading] = useState(false); const fileRef = useRef(null);
  const handleUpload = async (e) => {
    const file = e.target.files[0]; if(!file) return; setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try { const res = await fetch('/api/upload', {method:'POST', body:fd}); const json = await res.json(); if(json.success) onUpload(json.url); } catch(err){}
    setUploading(false); e.target.value='';
  };
  return (
    <div className="relative cursor-pointer h-36 bg-zinc-50 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-blue-500 hover:bg-blue-50 flex items-center justify-center overflow-hidden transition-all mb-4" onClick={()=>fileRef.current?.click()}>
      <input type="file" accept="image/*" ref={fileRef} onChange={handleUpload} className="hidden" />
      {uploading ? <FaSpinner className="animate-spin text-blue-600 text-2xl" /> : (url ? <img src={url} className="w-full h-full object-cover" /> : <div className="text-zinc-400 flex flex-col items-center"><FaUpload className="mb-2 text-xl"/><span className="text-[10px] font-bold uppercase">上传新闻封面</span></div>)}
    </div>
  );
};

export default function NewsManager() {
  const [view, setView] = useState('list');
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const [currentSlug, setCurrentSlug] = useState('');
  const [globalData, setGlobalData] = useState({ thumbnail: '', date: new Date().toISOString().split('T')[0], category: 'Company News', isFeatured: false, author: 'Cheermo Official' });
  const [langData, setLangData] = useState(LANGUAGES.reduce((a, l) => ({ ...a, [l.id]: { title: '', content: '', category: '', seoTitle: '', seoDesc: '', seoKeywords: '' } }), {}));
  const [activeLang, setActiveLang] = useState('1');

  const fetchNews = () => fetch('/api/news/smart').then(res => res.json()).then(json => { if (json.success) setNews(json.data); });
  useEffect(() => { fetchNews(); }, [view]);

  const autoTranslateToAll = async () => {
    const zh = langData['1']; if (!zh.title) return alert("请先填写中文标题");
    setIsTranslating(true); const newLang = { ...langData };
    for (let i = 1; i < LANGUAGES.length; i++) {
      const target = LANGUAGES[i];
      try {
        const res = await fetch('/api/translate', { 
          method: 'POST', headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ 
            texts: { t: zh.title, c: zh.content, cat: globalData.category, st: zh.seoTitle, sd: zh.seoDesc }, 
            targetLang: target.bingCode 
          }) 
        });
        const json = await res.json();
        if (json.success) newLang[target.id] = { title: json.data.t, content: json.data.c, category: json.data.cat, seoTitle: json.data.st, seoDesc: json.data.sd, seoKeywords: zh.seoKeywords };
      } catch (e) {}
    }
    setLangData(newLang); setIsTranslating(false); alert('✅ 全文及 SEO 翻译完成');
  };

  const handleSave = async () => {
    if (!currentSlug) return alert("Slug 必填");
    setLoading(true);
    await fetch('/api/news/smart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: currentSlug, globalData, langData }) });
    setLoading(false); setView('list');
  };

  const handleEdit = (g = null) => {
    if (g) {
      setCurrentSlug(g.slug); setGlobalData(g.global);
      const nL = {}; LANGUAGES.forEach(l => { nL[l.id] = g.langs[l.id] || { title: '', content: '', seoTitle: '', seoDesc: '', seoKeywords: '' }; });
      setLangData(nL);
    } else {
      setCurrentSlug(''); setGlobalData({ thumbnail: '', date: new Date().toISOString().split('T')[0], category: 'Company News', isFeatured: false, author: 'Cheermo Official' });
      setLangData(LANGUAGES.reduce((a, l) => ({ ...a, [l.id]: { title: '', content: '', seoTitle: '', seoDesc: '', seoKeywords: '' } }), {}));
    }
    setView('edit');
  };

  const handleDelete = async (slug) => {
    if (confirm(`彻底删除该新闻？`)) { await fetch(`/api/news/smart?slug=${slug}`, { method: 'DELETE' }); fetchNews(); }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-zinc-900 font-sans text-sm selection:bg-blue-600 selection:text-white">
      <Head>
        <title>资讯中心 | CheermoOS</title>
        <link rel="stylesheet" href="https://unpkg.com/react-quill@1.3.3/dist/quill.snow.css" />
      </Head>
      <Sidebar />
      <div className="flex-1 overflow-y-auto h-screen relative">
        {view === 'edit' ? (
          <div className="max-w-6xl mx-auto px-8 pb-20">
            <div className="sticky top-0 z-50 bg-[#F5F5F7]/95 backdrop-blur-md pt-8 pb-4 border-b border-zinc-200 mb-8">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button onClick={() => setView('list')} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-900 shadow-sm border border-zinc-200 transition-all"><FaArrowLeft /></button>
                  <div><h1 className="text-xl font-black">撰写新闻快讯</h1><p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Article Editor Pro</p></div>
                </div>
                <button onClick={handleSave} disabled={loading} className="px-10 py-3 bg-blue-600 text-white rounded-full font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center gap-2">
                  {loading ? <FaSpinner className="animate-spin" /> : <FaSave/>} 发布并更新全球站点
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* 左侧：内容设置 */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                  <h2 className="text-sm font-black mb-6 flex items-center gap-2 border-b border-zinc-50 pb-4"><FaTags className="text-blue-600"/> 核心属性</h2>
                  <div className="space-y-4">
                    <ImageUploader url={globalData.thumbnail} onUpload={(url)=>setGlobalData({...globalData, thumbnail: url})} />
                    <div><label className="text-[10px] font-black text-zinc-400 uppercase mb-1 block ml-1">内容分类</label>
                      <div className="relative group">
                      <select 
                        value={globalData.category} 
                        onChange={e=>{
                        const val = e.target.value;
                        setGlobalData({...globalData, category: val});
                        // 同步给当前语言（中文）的数据包
                        if(activeLang === '1') {
                           setLangData({...langData, '1': {...langData['1'], category: val}});
                        }
                      }} 
                        className="w-full bg-zinc-50 border border-zinc-100 p-3 rounded-xl outline-none font-bold text-zinc-700 appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500/10 focus:bg-white transition-all"
                      >
                        {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                    </div>
                    <div><label className="text-[10px] font-black text-zinc-400 uppercase mb-1 block ml-1">URL Slug</label><input value={currentSlug} onChange={e=>setCurrentSlug(e.target.value)} placeholder="new-product-launch" className="w-full bg-zinc-50 p-2.5 rounded-xl outline-none font-mono text-xs text-blue-600" /></div>
                    <div><label className="text-[10px] font-black text-zinc-400 uppercase mb-1 block ml-1">发布日期</label><input type="date" value={globalData.date} onChange={e=>setGlobalData({...globalData, date: e.target.value})} className="w-full bg-zinc-50 p-2.5 rounded-xl outline-none font-bold" /></div>
                    <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                      <input type="checkbox" checked={globalData.isFeatured} onChange={e=>setGlobalData({...globalData, isFeatured: e.target.checked})} className="w-4 h-4 accent-blue-600" />
                      <span className="text-xs font-bold text-zinc-700">作为置顶新闻展示 (Featured)</span>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900 p-6 rounded-3xl shadow-lg text-white">
                  <h2 className="text-sm font-black mb-4 flex items-center gap-2 border-b border-white/10 pb-4"><FaRocket className="text-yellow-400"/> 该篇文章 SEO 配置</h2>
                  <div className="space-y-4">
                    <div><label className="text-[9px] font-bold text-zinc-500 mb-1 uppercase block">SEO Title</label><input value={langData[activeLang].seoTitle} onChange={e=>setLangData({...langData, [activeLang]: {...langData[activeLang], seoTitle: e.target.value}})} className="w-full bg-black/50 border border-white/10 p-2.5 rounded-lg outline-none text-xs" /></div>
                    <div><label className="text-[9px] font-bold text-zinc-500 mb-1 uppercase block">SEO Description</label><textarea rows="3" value={langData[activeLang].seoDesc} onChange={e=>setLangData({...langData, [activeLang]: {...langData[activeLang], seoDesc: e.target.value}})} className="w-full bg-black/50 border border-white/10 p-2.5 rounded-lg outline-none text-xs"></textarea></div>
                  </div>
                </div>
              </div>

              {/* 右侧：正文编辑 */}
              <div className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
                <div className="flex bg-zinc-50 p-2 gap-2 border-b border-zinc-100 overflow-x-auto no-scrollbar">
                  {LANGUAGES.map(lang => (
                    <button key={lang.id} onClick={()=>setActiveLang(lang.id)} className={`px-6 py-2 rounded-xl font-bold text-xs transition-all ${activeLang === lang.id ? 'bg-white text-blue-600 shadow-sm scale-105' : 'text-zinc-400 hover:bg-zinc-200'}`}>
                      {lang.code} {langData[lang.id].title && '✓'}
                    </button>
                  ))}
                </div>
                <div className="p-8">
                  <div className="flex justify-between items-center mb-8 border-b border-zinc-50 pb-6">
                    <h2 className="text-xl font-black">撰写 {LANGUAGES.find(l=>l.id===activeLang).name} 稿件</h2>
                    {activeLang === '1' && (
                      <button onClick={autoTranslateToAll} disabled={isTranslating} className="text-xs bg-blue-600 text-white px-5 py-2 rounded-full font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md shadow-blue-100">
                        {isTranslating ? <FaSpinner className="animate-spin" /> : <FaRobot />} AI多国语言翻译
                      </button>
                    )}
                  </div>
                  <div className="space-y-6">
                    <input value={langData[activeLang].title} onChange={e=>setLangData({...langData, [activeLang]: {...langData[activeLang], title: e.target.value}})} placeholder="输入吸引人的大标题" className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-2xl font-black outline-none focus:ring-2 focus:ring-blue-600/10" />
                    <div className="min-h-[400px] border-2 border-zinc-100 rounded-2xl overflow-hidden focus-within:border-blue-600/30 transition-all">
                      <ReactQuill theme="snow" value={langData[activeLang].content} onChange={val => setLangData({...langData, [activeLang]:{...langData[activeLang], content: val}})} modules={{toolbar:[[{header:[1,2,3,false]}],['bold','italic','underline','strike'],[{list:'ordered'},{list:'bullet'}],['link','image','video'],['clean']]}} className="h-[400px] pb-12" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-8 py-10">
            <div className="flex justify-between items-end mb-10">
              <div><h1 className="text-2xl font-black mb-1">企业新闻发布中心</h1><p className="text-zinc-500 font-medium">管理全球 7 国语言的资讯与品牌动态</p></div>
              <button onClick={() => handleEdit()} className="bg-blue-600 text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-all"><FaPlus /> 撰写新快讯</button>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-zinc-50/50 border-b border-zinc-100"><th className="py-4 px-6 text-zinc-400 text-[10px] font-black uppercase tracking-wider">文章概览</th><th className="py-4 px-6 text-zinc-400 text-[10px] font-black uppercase tracking-wider text-center">多语言</th><th className="py-4 px-6 text-zinc-400 text-[10px] font-black uppercase tracking-wider text-right">操作</th></tr></thead>
                <tbody className="divide-y divide-zinc-50">
                  {news.map(n => (
                    <tr key={n.slug} className="group hover:bg-blue-50/30 transition-colors">
                      <td className="py-4 px-6 flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-100 flex-shrink-0 shadow-sm"><img src={n.global.thumbnail || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" /></div>
                        <div>
                          <div className="flex items-center gap-2">
                            {n.global.isFeatured && <span className="bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">置顶</span>}
                            <span className="bg-zinc-100 text-zinc-500 text-[9px] font-bold px-2 py-0.5 rounded-full">{n.global.category}</span>
                            <span className="text-[13px] font-bold text-zinc-900 line-clamp-1">{n.langs['1']?.title || '未命名'}</span>
                          </div>
                          <div className="text-[10px] text-zinc-400 mt-1 flex items-center gap-3">
                             <span className="font-mono">{n.slug}</span>
                             <span>|</span>
                             <span>{n.global.date}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-50 rounded-full border border-zinc-100 shadow-inner">
                           <div className={`w-2 h-2 rounded-full ${Object.keys(n.langs).length >= 7 ? 'bg-green-500' : 'bg-yellow-400'}`}></div>
                           <span className="text-[11px] font-bold">{Object.keys(n.langs).length}/7</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-2">
                           <button onClick={()=>handleEdit(n)} className="p-2.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all"><FaEdit/></button>
                           <button onClick={()=>handleDelete(n.slug)} className="p-2.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-all"><FaTrash/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {news.length === 0 && <tr><td colSpan="3" className="p-20 text-center text-zinc-400 font-bold uppercase tracking-widest opacity-30">暂无新闻数据</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
