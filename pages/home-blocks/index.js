import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Sidebar from '../../components/Sidebar';
import { 
  FaThLarge, FaVideo, FaImages, FaUpload, FaSpinner, FaRobot, 
  FaSave, FaCheck, FaTrash, FaChartBar, FaLink 
} from 'react-icons/fa';

const LANGUAGES = [
  { id: '1', code: 'ZH', bingCode: 'zh-Hans', name: '中文' }, 
  { id: '2', code: 'EN', bingCode: 'en', name: 'EN' }, 
  { id: '3', code: 'RU', bingCode: 'ru', name: 'RU' }, 
  { id: '4', code: 'ES', bingCode: 'es', name: 'ES' }, 
  { id: '5', code: 'AR', bingCode: 'ar', name: 'AR' }, 
  { id: '6', code: 'JA', bingCode: 'ja', name: 'JA' }, 
  { id: '7', code: 'TR', bingCode: 'tr', name: 'TR' }
];

const INITIAL_STATS = [
  { val: '180000m²', label: '生产基地' },
  { val: '61+', label: '销往全球国家' },
  { val: '30+ years', label: '粘胶新材企业' },
  { val: '100+', label: '发明专利' }
];

const Uploader = ({ url, onUpload, type = "image", placeholder, heightClass = "h-24", isMini = false }) => {
  const [uploading, setUploading] = useState(false); const fileRef = useRef(null);
  const handleUpload = async (e) => {
    const file = e.target.files[0]; if(!file) return; setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try { const res = await fetch('/api/upload', {method:'POST', body:fd}); const json = await res.json(); if(json.success) onUpload(json.url); } catch(err){}
    setUploading(false); e.target.value='';
  };
  return (
    <div className={`relative cursor-pointer w-full bg-zinc-50 rounded-xl border-2 border-dashed border-zinc-200 hover:border-blue-500 hover:bg-blue-50/30 flex items-center justify-center overflow-hidden transition-all ${heightClass}`} onClick={()=>fileRef.current?.click()}>
      <input type="file" accept={type==="image" ? "image/*" : "video/*"} ref={fileRef} onChange={handleUpload} className="hidden" />
      {uploading ? (
        <FaSpinner className="animate-spin text-blue-600 text-xl" />
      ) : (url ? (
        type==="image" ? <img src={url} className="w-full h-full object-cover"/> : <div className={`text-green-600 flex ${isMini ? 'flex-row gap-1.5' : 'flex-col'} items-center font-bold`}><FaCheck/><span className="text-[10px]">已就绪</span></div>
      ) : (
        <div className={`text-zinc-400 flex ${isMini ? 'flex-row gap-1.5' : 'flex-col'} items-center`}>
          <FaUpload className={isMini ? 'text-xs' : 'mb-1 text-lg'}/><span className="text-[10px] font-medium">{placeholder}</span>
        </div>
      ))}
    </div>
  );
};

export default function HomeBlocks() {
  const [loading, setLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeLang, setActiveLang] = useState('1');

  const defaultGlobal = { banners: [], stats: INITIAL_STATS.map(s => ({ val: s.val })), showcase: Array(4).fill({ image: '' }), videos: Array(4).fill({ thumbnail: '', url: '' }) };
  const defaultLang = LANGUAGES.reduce((acc, l) => {
    acc[l.id] = { banners: [], stats: INITIAL_STATS.map(s => ({ label: l.id === '1' ? s.label : '' })), showcase: Array(4).fill({ title: '', subtitle: '', link: '' }), videos: Array(4).fill({ title: '' }) };
    return acc;
  }, {});

  const [globalData, setGlobalData] = useState(defaultGlobal);
  const [langData, setLangData] = useState(defaultLang);

  useEffect(() => {
    fetch('/api/blocks/smart?key=home_blocks').then(res=>res.json()).then(json => {
      if(json.success && json.data) {
        const lg = json.data.globalData || {};
        const safeBanners = lg.banners || [];
        setGlobalData({ banners: safeBanners, stats: lg.stats || defaultGlobal.stats, showcase: lg.showcase || defaultGlobal.showcase, videos: lg.videos || defaultGlobal.videos });
        const ll = json.data.langData || {};
        const ml = {};
        LANGUAGES.forEach(l => {
           let b = ll[l.id]?.banners || [];
           while(b.length < safeBanners.length) b.push({title:'', subtitle:''});
           ml[l.id] = { 
             banners: b, 
             stats: ll[l.id]?.stats || defaultLang[l.id].stats,
             showcase: ll[l.id]?.showcase || defaultLang[l.id].showcase, 
             videos: ll[l.id]?.videos || defaultLang[l.id].videos 
           };
        });
        setLangData(ml);
      }
    });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    await fetch('/api/blocks/smart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: 'home_blocks', globalData, langData }) });
    setLoading(false); alert('✅ 首页全模块配置已同步成功');
  };

  const autoTranslate = async () => {
    const zh = langData['1'];
    setIsTranslating(true); const newLang = { ...langData };
    for (let i = 1; i < LANGUAGES.length; i++) {
      const target = LANGUAGES[i];
      const texts = {};
      zh.banners.forEach((b, idx) => { texts[`b_t_${idx}`] = b.title; texts[`b_s_${idx}`] = b.subtitle; });
      zh.stats.forEach((s, idx) => { texts[`st_l_${idx}`] = s.label; });
      zh.showcase.forEach((sc, idx) => { texts[`sc_t_${idx}`] = sc.title; texts[`sc_s_${idx}`] = sc.subtitle; });
      zh.videos.forEach((v, idx) => { texts[`v_t_${idx}`] = v.title; });

      try {
        const res = await fetch('/api/translate', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ texts, targetLang: target.bingCode }) });
        const json = await res.json(); 
        if (json.success) {
          newLang[target.id].banners = zh.banners.map((_, idx) => ({ title: json.data[`b_t_${idx}`], subtitle: json.data[`b_s_${idx}`] }));
          newLang[target.id].stats = zh.stats.map((_, idx) => ({ label: json.data[`st_l_${idx}`] }));
          newLang[target.id].showcase = zh.showcase.map((item, idx) => ({ ...item, title: json.data[`sc_t_${idx}`], subtitle: json.data[`sc_s_${idx}`] }));
          newLang[target.id].videos = zh.videos.map((_, idx) => ({ title: json.data[`v_t_${idx}`] }));
        }
      } catch (e) {}
    }
    setLangData({...newLang}); setIsTranslating(false); alert('✅ AI多国语言翻译完成');
  };

  const updateGlobalArray = (key, index, field, value) => { const arr = [...globalData[key]]; arr[index] = { ...arr[index], [field]: value }; setGlobalData({...globalData, [key]: arr}); };
  const updateLangArray = (lang, key, index, field, value) => { const arr = [...(langData[lang][key] || [])]; if (!arr[index]) arr[index] = {}; arr[index] = { ...arr[index], [field]: value }; setLangData({...langData, [lang]: { ...langData[lang], [key]: arr }}); };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-zinc-900 font-sans text-sm">
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
      <Head><title>首页模块 | CheermoOS</title></Head>
      <Sidebar />
      <div className="flex-1 overflow-y-auto h-screen relative no-scrollbar">
        <div className="max-w-6xl mx-auto px-8 pb-20">
          
          <div className="sticky top-0 z-50 bg-[#F5F5F7]/95 backdrop-blur-md pt-8 pb-4 border-b border-zinc-200">
            <div className="flex justify-between items-center mb-6">
              <div><h1 className="text-2xl font-black">首页模块布局</h1><p className="text-zinc-500 text-xs mt-1 font-medium tracking-tight">管理轮播、背书统计、品类橱窗与多媒体矩阵</p></div>
              <button onClick={handleSave} disabled={loading} className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold flex items-center gap-2 shadow-lg hover:bg-blue-700 transition-all">
                {loading ? <FaSpinner className="animate-spin" /> : <FaSave/>} 保存所有配置
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {LANGUAGES.map(l => (
                <button key={l.id} onClick={()=>setActiveLang(l.id)} className={`px-6 py-2 rounded-full font-bold text-xs transition-all flex-shrink-0 ${activeLang === l.id ? 'bg-zinc-900 text-white shadow-md' : 'bg-white text-zinc-500 hover:bg-zinc-100 border border-zinc-200'}`}>
                  {l.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-b-3xl rounded-tr-3xl shadow-sm border border-zinc-100 mt-4 overflow-visible">
            <div className="p-5 bg-blue-50/40 flex justify-between items-center border-b border-zinc-100 rounded-t-3xl">
               <span className="text-xs font-bold text-zinc-600">编辑语言：<span className="text-blue-600 font-black ml-1">{LANGUAGES.find(l=>l.id===activeLang).name}</span></span>
               {activeLang === '1' && (
                 <button onClick={autoTranslate} disabled={isTranslating} className="text-[11px] bg-blue-600 text-white px-5 py-2 rounded-full font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-sm">
                   {isTranslating ? <FaSpinner className="animate-spin"/> : <FaRobot/>} AI多国语言翻译
                 </button>
               )}
            </div>

            <div className="p-8 space-y-16">
              {/* 1. Banners */}
              <section>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-black flex items-center gap-2 text-zinc-800"><FaImages className="text-blue-600"/> 首页轮播图</h2>
                  <button onClick={()=>{setGlobalData({...globalData, banners: [...globalData.banners, {image:'', link:'', order:0}]}); const nl = {...langData}; LANGUAGES.forEach(l => nl[l.id].banners.push({title:'', subtitle:''})); setLangData(nl);}} className="text-xs bg-zinc-900 text-white px-4 py-2 rounded-lg font-bold hover:bg-black transition-colors">+ 新增轮播位</button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {globalData.banners?.map((b, i) => (
                    <div key={i} className="border border-zinc-100 p-5 rounded-2xl bg-zinc-50/50 relative group transition-all hover:bg-white hover:shadow-md">
                       <button onClick={()=>{if(confirm("删除？")){const ng={...globalData}; ng.banners.splice(i,1); setGlobalData(ng); const nl={...langData}; LANGUAGES.forEach(l=>nl[l.id].banners.splice(i,1)); setLangData(nl);}}} className="absolute top-3 right-3 text-red-500 bg-white shadow-sm p-2 rounded-lg hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10"><FaTrash size={12}/></button>
                       <Uploader heightClass="h-36" url={b.image} onUpload={(url)=>updateGlobalArray('banners', i, 'image', url)} placeholder="上传 1920x800 海报" />
                       <div className="space-y-3 mt-4">
                         <input placeholder="大标题" value={langData[activeLang].banners[i]?.title||''} onChange={e=>updateLangArray(activeLang, 'banners', i, 'title', e.target.value)} className="w-full p-2.5 text-sm font-bold rounded-xl border border-zinc-200 outline-none focus:border-blue-500 bg-white" />
                         <input placeholder="副标题" value={langData[activeLang].banners[i]?.subtitle||''} onChange={e=>updateLangArray(activeLang, 'banners', i, 'subtitle', e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-zinc-200 outline-none text-zinc-500 bg-white" />
                         <div className="flex gap-2">
                           <input placeholder="跳转链接" value={b.link} onChange={e=>updateGlobalArray('banners', i, 'link', e.target.value)} className="flex-1 p-2 text-[11px] rounded-lg border border-zinc-200 outline-none font-mono" />
                           <input type="number" placeholder="排序" value={b.order} onChange={e=>updateGlobalArray('banners', i, 'order', Number(e.target.value))} className="w-16 p-2 text-xs font-bold rounded-lg border border-zinc-200 outline-none text-center" />
                         </div>
                       </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 🌟 2. 优化：实力背书统计 (回归全站统一视觉) */}
              <section>
                <h2 className="text-lg font-black mb-6 flex items-center gap-2 text-zinc-800"><FaChartBar className="text-blue-600"/> 实力背书统计</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} className="border border-zinc-100 p-5 rounded-2xl bg-zinc-50/50 transition-all hover:bg-white hover:shadow-md space-y-4">
                       <div>
                         <label className="text-[10px] font-black text-zinc-400 uppercase block mb-1.5 ml-1">大字数据 (Global)</label>
                         <input 
                           value={globalData.stats[i]?.val||''} 
                           onChange={e=>updateGlobalArray('stats', i, 'val', e.target.value)} 
                           placeholder="如: 180000m²" 
                           className="w-full bg-white border border-zinc-200 rounded-xl p-2.5 text-lg font-black text-zinc-900 focus:border-blue-500 outline-none transition-all" 
                         />
                       </div>
                       <div>
                         <label className="text-[10px] font-black text-zinc-400 uppercase block mb-1.5 ml-1">说明文字 ({LANGUAGES.find(l=>l.id===activeLang).code})</label>
                         <input 
                           value={langData[activeLang].stats[i]?.label||''} 
                           onChange={e=>updateLangArray(activeLang, 'stats', i, 'label', e.target.value)} 
                           placeholder="如: 生产基地" 
                           className="w-full bg-white border border-zinc-200 rounded-xl p-2.5 text-xs font-bold text-zinc-600 focus:border-blue-500 outline-none transition-all" 
                         />
                       </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. Showcase */}
              <section>
                <h2 className="text-lg font-black mb-6 flex items-center gap-2 text-zinc-800"><FaThLarge className="text-blue-600"/> 品类橱窗矩阵</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                  {[0,1,2,3].map(i => (
                    <div key={i} className="border border-zinc-100 p-4 rounded-2xl bg-zinc-50/50 transition-all hover:bg-white hover:shadow-md">
                      <Uploader heightClass="h-32" url={globalData.showcase[i].image} onUpload={(url)=>updateGlobalArray('showcase', i, 'image', url)} placeholder="橱窗图封面" />
                      <div className="mt-4 space-y-2">
                        <input placeholder="标题" value={langData[activeLang].showcase[i]?.title||''} onChange={e=>updateLangArray(activeLang, 'showcase', i, 'title', e.target.value)} className="w-full p-2.5 text-xs rounded-lg border border-zinc-200 font-bold outline-none" />
                        <input placeholder="副标题" value={langData[activeLang].showcase[i]?.subtitle||''} onChange={e=>updateLangArray(activeLang, 'showcase', i, 'subtitle', e.target.value)} className="w-full p-2.5 text-[10px] rounded-lg border border-zinc-200 text-zinc-500 outline-none" />
                        <input placeholder="跳转链接" value={langData[activeLang].showcase[i]?.link||''} onChange={e=>updateLangArray(activeLang, 'showcase', i, 'link', e.target.value)} className="w-full p-2.5 text-[10px] rounded-lg border border-zinc-200 font-mono" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 4. Videos */}
              <section>
                <h2 className="text-lg font-black mb-6 flex items-center gap-2 text-zinc-800"><FaVideo className="text-blue-600"/> 2x2 视界矩阵</h2>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {[0,1,2,3].map(i => (
                    <div key={i} className="border border-zinc-100 p-5 rounded-2xl bg-zinc-50/50 flex flex-col md:flex-row gap-5 items-start transition-all hover:bg-white hover:shadow-md">
                      <div className="w-full md:w-2/5 flex-shrink-0">
                         <Uploader heightClass="h-32" url={globalData.videos[i].thumbnail} onUpload={(url)=>updateGlobalArray('videos', i, 'thumbnail', url)} placeholder="视频预览图" />
                      </div>
                      <div className="flex-1 w-full space-y-3">
                        <input placeholder="视频标题" value={langData[activeLang].videos[i]?.title||''} onChange={e=>updateLangArray(activeLang, 'videos', i, 'title', e.target.value)} className="w-full p-3 text-xs rounded-xl border border-zinc-200 outline-none font-bold focus:border-blue-500" />
                        <div className="bg-white p-2 rounded-xl flex items-center justify-between border border-zinc-100">
                          <span className="text-[10px] text-zinc-400 font-bold ml-2">本地 MP4</span>
                          <div className="w-28 h-8"><Uploader type="video" heightClass="h-8 !rounded-lg" isMini={true} url={globalData.videos[i].url} onUpload={(url)=>updateGlobalArray('videos', i, 'url', url)} placeholder="上传视频" /></div>
                        </div>
                        <input placeholder="外部 YouTube/MP4 URL" value={globalData.videos[i].url} onChange={e=>updateGlobalArray('videos', i, 'url', e.target.value)} className="w-full p-2 text-[10px] font-mono border-b border-zinc-100 outline-none text-blue-600 bg-transparent" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
