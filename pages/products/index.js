import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Sidebar from '../../components/Sidebar';
import { 
  FaPlus, FaEdit, FaTrash, FaLayerGroup, FaArrowLeft, 
  FaImages, FaUpload, FaSpinner, FaRobot, FaHashtag, FaSave, FaSortNumericDown, FaListUl, FaFilter, FaGripVertical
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

const PRODUCT_CATEGORIES = [
  { id: '1', name: '漆面保护膜', code: 'PPF' }, 
  { id: '2', name: '汽车窗膜', code: 'Window' }, 
  { id: '3', name: '建筑膜', code: 'Arch' },      
  { id: '4', name: '改色膜', code: 'Color' }       
];

const CATEGORY_TEMPLATES = {
  '1': [{ name: '膜面厚度 (Thickness)', value: '8.5mil' }, { name: '基材材质 (Base Material)', value: '顶级脂肪族 TPU' }, { name: '涂层技术 (Coating Tech)', value: '纳米自修复抗污' }, { name: '提升亮度 (Gloss Up)', value: '40%+' }, { name: '断裂伸长率 (Elongation)', value: '> 400%' }, { name: '抗黄变等级 (Anti-Yellowing)', value: '5级' }, { name: '质保年限 (Warranty)', value: '10 Years' }],
  '2': [{ name: '可见光透射率 (VLT)', value: '70%' }, { name: '红外线阻隔率 (IRR)', value: '95%' }, { name: '紫外线阻隔率 (UVR)', value: '99.9%' }, { name: '太阳能总阻隔率 (TSER)', value: '55%' }, { name: '内反光率 (Internal Ref.)', value: '6%' }, { name: '制造工艺 (Tech)', value: '多层磁控溅射' }, { name: '质保年限 (Warranty)', value: '10 Years' }],
  '3': [{ name: '可见光透射率 (VLT)', value: '35%' }, { name: '太阳能总阻隔率 (TSER)', value: '70%' }, { name: '遮阳系数 (SC)', value: '0.45' }, { name: 'U值 (U-Value)', value: '5.8 W/m²·K' }, { name: '防爆性能 (Safety)', value: 'Class A' }, { name: '质保年限 (Warranty)', value: '15 Years' }], 
  '4': [{ name: '膜面材质 (Material)', value: '高分子 PVC' }, { name: '表面效果 (Finish)', value: '高亮 Glossy' }, { name: '膜面厚度 (Thickness)', value: '5mil' }, { name: '导气槽 (Air Release)', value: '高密度菱形' }, { name: '耐候性 (Durability)', value: '3 Years' }] 
};

const ImageUploader = ({ url, onUpload, onDelete, placeholder = "上传图片", isMini = false, subtext = "" }) => {
  const [uploading, setUploading] = useState(false); const fileInputRef = useRef(null);
  
  const handleFileChange = async (e) => {
    const file = e.target.files[0]; if (!file) return; setUploading(true);
    const formData = new FormData(); formData.append('file', file);
    try { const res = await fetch('/api/upload', { method: 'POST', body: formData }); const json = await res.json(); if (json.success) onUpload(json.url); } catch (err) {}
    setUploading(false); e.target.value = ''; 
  };

  return (
    <div className={`relative group w-full bg-zinc-50 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-[#0071E3] hover:bg-blue-50 transition-all flex items-center justify-center overflow-hidden ${isMini ? 'h-32' : 'h-56'}`}>
      <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      {uploading ? (
        <FaSpinner className="animate-spin text-[#0071E3] text-xl" />
      ) : url ? (
        <>
          <img src={url} className="w-full h-full object-cover cursor-pointer" onClick={() => fileInputRef.current?.click()} />
          <div onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs backdrop-blur-sm cursor-pointer">更换图片</div>
          {onDelete && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(); }} 
              className={`absolute ${isMini ? 'top-2 right-2 w-6 h-6 text-[10px]' : 'top-3 right-3 w-8 h-8 text-xs'} bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-20 shadow-xl border-2 border-white hover:scale-110 hover:bg-red-600`}
            >
              <FaTrash />
            </button>
          )}
        </>
      ) : (
        <div className="text-zinc-400 flex flex-col items-center px-6 text-center cursor-pointer w-full h-full justify-center" onClick={() => fileInputRef.current?.click()}>
          <FaUpload className={`${isMini ? 'text-2xl mb-2' : 'text-4xl mb-4'}`}/>
          <span className="text-[14px] font-black uppercase tracking-wider text-zinc-800 mb-1">{placeholder}</span>
          {subtext && <span className="text-[12px] font-black text-[#0071E3] tracking-tighter bg-blue-50 px-3 py-1 rounded-full">{subtext}</span>}
        </div>
      )}
    </div>
  );
};

export default function ProductsManager() {
  const [view, setView] = useState('list'); 
  const [products, setProducts] = useState([]); 
  const [seriesList, setSeriesList] = useState([]); 
  const [seriesTab, setSeriesTab] = useState('1'); 
  const [loading, setLoading] = useState(false); 
  const [isTranslating, setIsTranslating] = useState(false);
  const [filterCat, setFilterCat] = useState('all');
  const [filterSeries, setFilterSeries] = useState('all'); 
  const [currentSlug, setCurrentSlug] = useState(''); 
  const [isNewProduct, setIsNewProduct] = useState(true);
  const [globalData, setGlobalData] = useState({ category: '1', series: '', order: 0, image: '', gallery: ['', ''], specs: CATEGORY_TEMPLATES['1'] });
  const [langData, setLangData] = useState(LANGUAGES.reduce((a, l) => ({ ...a, [l.id]: { name: '', desc: '' } }), {})); 
  const [activeLang, setActiveLang] = useState('1');

  // 🌟 拖拽专属 State
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  const loadInitialData = async () => {
    try {
      const sRes = await fetch('/api/blocks/smart?key=product_series');
      const sJson = await sRes.json();
      const currentSeries = sJson.data?.globalData?.list || [];
      setSeriesList(currentSeries);

      const pRes = await fetch('/api/products/smart');
      const pJson = await pRes.json();
      if (pJson.success) {
        const sorted = pJson.data.sort((a, b) => {
          const sA = currentSeries.find(s => s.name === a.global.series)?.order ?? 999;
          const sB = currentSeries.find(s => s.name === b.global.series)?.order ?? 999;
          if (sA !== sB) return sA - sB;
          return (a.global.order || 0) - (b.global.order || 0);
        });
        setProducts(sorted);
      }
    } catch(e) {}
  };

  useEffect(() => { loadInitialData(); }, [view]);
  useEffect(() => { setFilterSeries('all'); }, [filterCat]);

  const handleCategoryChange = (newCatId) => { 
    if (String(globalData.category) !== String(newCatId)) {
      setGlobalData(prev => ({ ...prev, category: newCatId, series: '', specs: CATEGORY_TEMPLATES[newCatId].map(s => ({ ...s, value: '' })) })); 
    }
  };

  const handleNameChange = (val) => {
    setLangData({...langData, [activeLang]: {...langData[activeLang], name: val}});
    if (isNewProduct && activeLang === '1') {
      const slug = val.replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').toLowerCase().replace(/^-|-$/g, '');
      if (slug) setCurrentSlug(slug);
    }
  };

  const handleEdit = (group = null) => {
    if (group) { 
      setIsNewProduct(false); setCurrentSlug(group.slug); const main = group.global; 
      setGlobalData({ 
        category: String(main.category || '1'), series: main.series || '', order: main.order || 0, 
        image: main.image || '', gallery: main.gallery?.length ? main.gallery : ['', ''], 
        specs: main.specs?.length ? main.specs : CATEGORY_TEMPLATES[main.category || '1'] 
      }); 
      setLangData(LANGUAGES.reduce((a, l) => ({ ...a, [l.id]: group.langs[l.id] || { name: '', desc: '' } }), {})); 
    } else { 
      setIsNewProduct(true); setCurrentSlug(''); 
      setGlobalData({ category: '1', series: '', order: 0, image: '', gallery: ['', ''], specs: CATEGORY_TEMPLATES['1'].map(s => ({...s, value: ''})) }); 
      setLangData(LANGUAGES.reduce((a, l) => ({ ...a, [l.id]: { name: '', desc: '' } }), {})); 
    }
    setView('edit'); setActiveLang('1');
  };

  const handleSave = async () => {
    if (!currentSlug || !langData['1'].name) return alert("型号Slug和名称必填");
    setLoading(true);
    const payload = {
       slug: currentSlug,
       globalData: { 
          category: globalData.category,
          series: globalData.series, 
          order: Number(globalData.order), 
          image: globalData.image,
          gallery: globalData.gallery.filter(u => u && u.trim() !== ''), 
          specs: globalData.specs.filter(s => s.name.trim() !== '') 
       },
       langData: langData
    };
    const res = await fetch('/api/products/smart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if(res.ok) { setView('list'); } else { alert("保存失败"); }
    setLoading(false);
  };

  const handleSaveSeries = async () => {
    setLoading(true);
    await fetch('/api/blocks/smart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: 'product_series', globalData: { list: seriesList }, langData: {} }) });
    alert("✅ 系列架构已更新"); setView('list'); setLoading(false);
  };

  const autoTranslateToAll = async () => {
    const zhData = langData['1']; if (!zhData.name) return alert("请先填写中文内容"); 
    setIsTranslating(true); const newLangData = { ...langData };
    for (let i = 1; i < LANGUAGES.length; i++) {
      const target = LANGUAGES[i];
      try { 
        const res = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texts: zhData, targetLang: target.bingCode }) }); 
        const json = await res.json(); if (json.success) newLangData[target.id] = json.data; 
      } catch (e) {}
    }
    setLangData(newLangData); setIsTranslating(false); alert('✅ AI 翻译同步完成！');
  };

  const handleDelete = async (slug) => { if (confirm(`确定删除 ${slug}？`)) { await fetch(`/api/products/smart?slug=${slug}`, { method: 'DELETE' }); loadInitialData(); } };

  // 🌟 提取过滤后的列表
  const filteredProducts = products.filter(p => {
    const matchCat = filterCat === 'all' || String(p.global.category) === String(filterCat);
    const matchSeries = filterSeries === 'all' || p.global.series === filterSeries;
    return matchCat && matchSeries;
  });

  const availableSeriesForFilter = filterCat === 'all' ? [] : seriesList.filter(s => String(s.categoryId) === String(filterCat)).sort((a,b)=>a.order - b.order);

  // ==========================================
  // 🌟 全新无缝拖拽逻辑 (不污染原代码)
  // ==========================================
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragLeave = () => { setDragOverIndex(null); };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      handleDragEnd(); return;
    }

    setIsSavingOrder(true);
    // 重新排序过滤后的列表
    const newFiltered = [...filteredProducts];
    const draggedItem = newFiltered[draggedIndex];
    newFiltered.splice(draggedIndex, 1);
    newFiltered.splice(dropIndex, 0, draggedItem);

    // 重新分配自然排序权重
    newFiltered.forEach((item, i) => { item.global.order = i + 1; });

    // 更新主状态以立刻在前端生效，拒绝卡顿
    const updatedProducts = products.map(p => {
       const found = newFiltered.find(nf => nf.slug === p.slug);
       return found ? { ...p, global: { ...p.global, order: found.global.order } } : p;
    });

    const sortedProducts = updatedProducts.sort((a, b) => {
      const sA = seriesList.find(s => s.name === a.global.series)?.order ?? 999;
      const sB = seriesList.find(s => s.name === b.global.series)?.order ?? 999;
      if (sA !== sB) return sA - sB;
      return (a.global.order || 0) - (b.global.order || 0);
    });
    setProducts(sortedProducts);

    // 后台静默保存
    try {
       const promises = newFiltered.map(item =>
         fetch('/api/products/smart', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ slug: item.slug, globalData: item.global, langData: item.langs })
         })
       );
       await Promise.all(promises);
    } catch(err) { console.error('排序保存失败', err); }

    handleDragEnd();
    setIsSavingOrder(false);
  };


  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-[#1D1D1F] font-sans text-sm selection:bg-[#0071E3] selection:text-white">
      <Head><title>商品管理 | CheermoOS</title></Head>
      <Sidebar />
      <div className="flex-1 overflow-y-auto h-screen relative no-scrollbar text-start">
        
        {view === 'edit' && (
          <div className="max-w-6xl mx-auto px-8 pb-20">
            <div className="sticky top-0 z-50 bg-[#F5F5F7]/95 backdrop-blur-md pt-8 pb-4 border-b border-zinc-200 mb-8 flex justify-between items-center">
              <div className="flex items-center gap-4 text-start">
                <button onClick={() => setView('list')} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-400 border border-zinc-200 shadow-sm transition-all hover:text-[#1D1D1F]"><FaArrowLeft /></button>
                <div><h1 className="text-xl font-black uppercase tracking-tight">{isNewProduct ? '添加商品' : '编辑商品详情'}</h1><p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Product Studio Pro</p></div>
              </div>
              <button onClick={handleSave} disabled={loading} className="px-10 py-3 bg-[#0071E3] text-white rounded-full font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center gap-2">
                {loading ? <FaSpinner className="animate-spin" /> : <FaSave/>} 保存商品
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                  <h2 className="text-sm font-black mb-6 flex items-center gap-2 border-b border-zinc-50 pb-4 uppercase"><FaLayerGroup className="text-[#0071E3]"/> 核心分类</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {PRODUCT_CATEGORIES.map(cat => (
                      <button key={cat.id} onClick={() => handleCategoryChange(cat.id)} className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${String(globalData.category) === String(cat.id) ? 'bg-[#0071E3] text-white shadow-lg' : 'bg-zinc-50 text-zinc-400 border border-zinc-100 hover:bg-zinc-100'}`}>{cat.code}</button>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100 text-start">
                   <h2 className="text-sm font-black mb-6 flex items-center gap-2 border-b border-zinc-50 pb-4 uppercase tracking-tighter"><FaSortNumericDown className="text-[#0071E3]"/> 系列与排序</h2>
                   <div className="space-y-4">
                     <div>
                        <label className="text-[10px] font-black text-zinc-400 uppercase block mb-2 ml-1 text-start">所属系列</label>
                        <select value={globalData.series} onChange={e => setGlobalData({...globalData, series: e.target.value})} className="w-full bg-zinc-50 rounded-xl p-3 text-xs font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-[#0071E3]">
                           <option value="">-- 独立单品 / 无系列 --</option>
                           {seriesList.filter(s => String(s.categoryId) === String(globalData.category)).sort((a,b)=>a.order - b.order).map((s, idx) => <option key={idx} value={s.name}>{s.name}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="text-[10px] font-black text-zinc-400 uppercase block mb-2 ml-1 text-start">单品排序权重 (拖拽后自动修改)</label>
                        <input type="number" value={globalData.order} onChange={e => setGlobalData({...globalData, order: parseInt(e.target.value) || 0})} className="w-full bg-zinc-50 rounded-xl p-3 text-xs font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-[#0071E3]" />
                     </div>
                   </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100 text-start">
                  <div className="flex justify-between items-center border-b border-zinc-50 pb-4 mb-6"><h2 className="text-sm font-black uppercase flex items-center gap-2"><FaHashtag className="text-[#0071E3]"/> 技术参数</h2><button onClick={() => setGlobalData({...globalData, specs: [...globalData.specs, {name:'', value:''}]})} className="text-[10px] font-black uppercase text-[#0071E3] flex items-center gap-1 hover:underline"><FaPlus/> 新增</button></div>
                  <div className="space-y-3">
                    {globalData.specs.map((spec, idx) => (
                      <div key={idx} className="flex gap-2 items-center bg-zinc-50 p-2 rounded-xl border border-zinc-100 group">
                        <input placeholder="参数名" value={spec.name} onChange={e => { const s = [...globalData.specs]; s[idx].name = e.target.value; setGlobalData({...globalData, specs: s}); }} className="w-[75%] bg-transparent p-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 outline-none text-start" />
                        <div className="w-[1px] h-6 bg-zinc-200"></div>
                        <input placeholder="数据" value={spec.value} onChange={e => { const s = [...globalData.specs]; s[idx].value = e.target.value; setGlobalData({...globalData, specs: s}); }} className="w-[18%] bg-transparent p-2 text-xs font-black text-[#1D1D1F] outline-none text-center" />
                        <button onClick={() => { const ns = globalData.specs.filter((_, i) => i !== idx); setGlobalData({...globalData, specs: ns}) }} className="text-zinc-300 hover:text-red-500 p-1 transition-colors"><FaTrash size={10}/></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-8">
                <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
                  <div className="flex bg-zinc-50 p-2 gap-2 border-b border-zinc-100 overflow-x-auto no-scrollbar text-start">
                    {LANGUAGES.map(lang => (
                      <button key={lang.id} onClick={()=>setActiveLang(lang.id)} className={`px-6 py-2 rounded-xl font-bold text-xs transition-all ${activeLang === lang.id ? 'bg-[#1D1D1F] text-white shadow-sm scale-105' : 'text-zinc-400 hover:bg-zinc-200'}`}>{lang.code} {langData[lang.id].name && '✓'}</button>
                    ))}
                  </div>
                  <div className="p-10 text-start">
                    <div className="flex justify-between items-center mb-8 border-b border-zinc-50 pb-6">
                      <h2 className="text-xl font-black uppercase tracking-tight">填写 {LANGUAGES.find(l=>l.id===activeLang).name} 产品资料</h2>
                      {activeLang === '1' && (
                         <button onClick={autoTranslateToAll} disabled={isTranslating} className="text-[10px] bg-[#0071E3] text-white px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 hover:bg-blue-700 transition-all shadow-sm">
                           {isTranslating ? <FaSpinner className="animate-spin" /> : <FaRobot />} 一键多国翻译
                         </button>
                      )}
                    </div>
                    <div className="space-y-6">
                      <div><label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2 ml-1">型号 Slug (URL地址)</label><input value={currentSlug} onChange={e => setCurrentSlug(e.target.value)} disabled={!isNewProduct} className={`w-full bg-zinc-50 rounded-xl p-4 font-mono text-sm font-bold outline-none ring-1 ring-zinc-100 ${isNewProduct?'text-[#0071E3] focus:ring-2 focus:ring-[#0071E3]':'text-zinc-400 cursor-not-allowed'}`} /></div>
                      <div><label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2 ml-1 text-start">商品展示名称</label><input value={langData[activeLang].name} onChange={e => handleNameChange(e.target.value)} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-xl font-black text-[#1D1D1F] outline-none focus:ring-2 focus:ring-[#0071E3] transition-all" /></div>
                      <div><label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2 ml-1 text-start">详情描述</label><textarea rows="10" value={langData[activeLang].desc} onChange={e => setLangData({...langData, [activeLang]: {...langData[activeLang], desc: e.target.value}})} className="w-full bg-zinc-50 border-none rounded-2xl p-8 text-base font-medium outline-none leading-relaxed resize-none focus:ring-2 focus:ring-[#0071E3]"></textarea></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-10 rounded-3xl shadow-sm border border-zinc-100 text-start">
                   <h2 className="text-sm font-black flex items-center gap-2 border-b border-zinc-50 pb-6 uppercase tracking-tighter"><FaImages className="text-[#0071E3]"/> 商品图片库</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-6 text-start">
                      <div className="space-y-4">
                        <label className="text-[11px] font-black text-[#1D1D1F] uppercase tracking-wider block ml-1 text-start">商品橱窗图</label>
                        <ImageUploader 
                          url={globalData.image} 
                          onUpload={(url) => setGlobalData({...globalData, image: url})} 
                          onDelete={() => setGlobalData({...globalData, image: ''})}
                          placeholder="上传主图" 
                          subtext="建议: 298 × 397 px" 
                        />
                      </div>
                      <div className="space-y-4 text-start">
                        <label className="text-[11px] font-black text-[#1D1D1F] uppercase tracking-wider block ml-1 text-start">详情页展示图集</label>
                        <div className="grid grid-cols-2 gap-4 text-start">
                          {globalData.gallery.map((url, idx) => (
                            <div key={idx} className="relative text-start">
                              <ImageUploader 
                                isMini={true} 
                                url={url} 
                                onUpload={(newUrl) => { const ng=[...globalData.gallery]; ng[idx]=newUrl; setGlobalData({...globalData, gallery:ng}) }} 
                                onDelete={()=>{const ng=globalData.gallery.filter((_, i)=>i!==idx); setGlobalData({...globalData, gallery:ng})}}
                                placeholder="图集" 
                                subtext="1200x800" 
                              />
                            </div>
                          ))}
                          <button onClick={() => setGlobalData({...globalData, gallery: [...globalData.gallery, '']})} className="h-32 flex flex-col items-center justify-center bg-zinc-50 border-2 border-dashed border-zinc-200 rounded-2xl text-zinc-400 hover:text-[#0071E3] hover:border-[#0071E3] transition-all">
                             <FaPlus className="mb-1" /><span className="text-[9px] font-black uppercase tracking-widest text-start">新增位</span>
                          </button>
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'series' && (
          <div className="max-w-5xl mx-auto px-8 py-12 text-start">
             <div className="flex justify-between items-center mb-10 border-b border-zinc-100 pb-8 text-start">
                <div className="flex items-center gap-4">
                  <button onClick={() => setView('list')} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-zinc-400 border border-zinc-200 transition-all hover:text-[#1D1D1F]"><FaArrowLeft /></button>
                  <h1 className="text-2xl font-black uppercase tracking-tight text-[#1D1D1F]">系列管理</h1>
                </div>
                <button onClick={handleSaveSeries} className="px-8 py-2.5 bg-[#0071E3] text-white rounded-xl font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-all"><FaSave/> 保存全部分类</button>
             </div>

             <div className="flex gap-2 mb-8 bg-zinc-100 p-1.5 rounded-2xl inline-flex border border-zinc-200 text-start">
                {PRODUCT_CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => setSeriesTab(cat.id)} className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${seriesTab === cat.id ? 'bg-white text-[#0071E3] shadow-md scale-[1.02]' : 'text-zinc-400 hover:text-zinc-600'}`}>{cat.name}</button>
                ))}
             </div>

             <div className="bg-white rounded-3xl border border-zinc-100 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-zinc-50 border-b border-zinc-100 text-start"><tr className="text-[10px] font-black uppercase tracking-widest text-zinc-400"><th className="p-6">系列展示名称</th><th className="p-6 text-center">系列全局排序</th><th className="p-6 text-right">操作</th></tr></thead>
                   <tbody className="divide-y divide-zinc-50 font-bold">
                     {seriesList.filter(s => String(s.categoryId) === String(seriesTab)).sort((a,b)=>a.order - b.order).map((s, idx) => {
                       const originalIndex = seriesList.findIndex(item => item === s);
                       return (
                        <tr key={idx} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="p-6 text-start"><input value={s.name} onChange={e=>{const nl=[...seriesList]; nl[originalIndex].name=e.target.value; setSeriesList(nl);}} className="w-full bg-zinc-50 border-none rounded-lg p-3 font-black text-[#1D1D1F] text-start outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></td>
                          <td className="p-6 text-center"><input type="number" value={s.order} onChange={e=>{const nl=[...seriesList]; nl[originalIndex].order=parseInt(e.target.value)||0; setSeriesList(nl);}} className="w-24 bg-zinc-50 border-none rounded-lg p-3 text-center mx-auto block font-black text-[#0071E3] outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></td>
                          <td className="p-6 text-right"><button onClick={()=>{const nl=seriesList.filter(item=>item!==s); setSeriesList(nl);}} className="p-3 text-red-400 hover:text-red-600 transition-all"><FaTrash/></button></td>
                        </tr>
                       )
                     })}
                   </tbody>
                </table>
                <button onClick={() => setSeriesList([...seriesList, {name: '新系列', order: 0, categoryId: seriesTab}])} className="w-full py-6 bg-zinc-50/30 text-zinc-400 text-xs font-black uppercase tracking-widest hover:bg-zinc-50 hover:text-[#0071E3] transition-all flex items-center justify-center gap-2 border-t border-zinc-50"><FaPlus/> 在当前分类下新增系列</button>
             </div>
          </div>
        )}

        {view === 'list' && (
          <div className="max-w-7xl mx-auto px-8 py-10">
            <div className="flex justify-between items-end mb-10 text-start">
              <div>
                 <h1 className="text-2xl font-black mb-1 uppercase tracking-tighter text-[#1D1D1F] text-start flex items-center gap-3">
                    商品列表中心
                    {/* 🌟 排序保存进度提示 */}
                    {isSavingOrder && <span className="text-[10px] tracking-widest bg-blue-50 text-[#0071E3] px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-blue-100"><FaSpinner className="animate-spin" /> 后台自动保存排序中...</span>}
                 </h1>
                 <p className="text-zinc-500 font-medium tracking-tight text-start">管理全球 7 国语言在线产品库</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setView('series')} className="bg-white border border-gray-200 text-zinc-600 px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-sm hover:bg-gray-50 hover:text-[#0071E3] transition-all"><FaListUl /> 系列架构</button>
                <button onClick={() => handleEdit()} className="bg-[#0071E3] text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-all"><FaPlus /> 添加商品</button>
              </div>
            </div>
            
            <div className="flex gap-2 mb-4 bg-white p-2 rounded-2xl shadow-sm inline-flex border border-zinc-100 text-start">
               <button onClick={() => setFilterCat('all')} className={`px-8 py-2 rounded-xl text-sm font-bold transition-all ${filterCat === 'all' ? 'bg-[#1D1D1F] text-white shadow-md' : 'text-zinc-500 hover:bg-zinc-100'}`}>全部大类</button>
               {PRODUCT_CATEGORIES.map(cat => (<button key={cat.id} onClick={() => setFilterCat(cat.id)} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filterCat === cat.id ? 'bg-[#0071E3] text-white shadow-md' : 'text-zinc-500 hover:bg-zinc-100'}`}>{cat.name}</button>))}
            </div>

            {filterCat !== 'all' && availableSeriesForFilter.length > 0 && (
              <div className="flex gap-2 mb-6 ml-2 items-center flex-wrap">
                <FaFilter className="text-zinc-300 text-xs mr-1" />
                <button onClick={() => setFilterSeries('all')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterSeries === 'all' ? 'bg-zinc-200 text-zinc-800' : 'text-zinc-500 hover:bg-zinc-100 border border-zinc-200/50'}`}>全部系列</button>
                {availableSeriesForFilter.map(s => (
                  <button key={s.name} onClick={() => setFilterSeries(s.name)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterSeries === s.name ? 'bg-blue-100 text-[#0071E3]' : 'text-zinc-500 hover:bg-zinc-100 border border-zinc-200/50'}`}>
                    {s.name}
                  </button>
                ))}
              </div>
            )}
            {filterCat !== 'all' && availableSeriesForFilter.length === 0 && <div className="mb-6"></div>}

            <div className="bg-white rounded-[3rem] shadow-sm border border-zinc-100 overflow-hidden text-start">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-zinc-50/50 border-b border-zinc-100 text-start">
                   <th className="py-5 px-8 text-zinc-400 text-[10px] font-black uppercase tracking-widest text-start">型号 / 系列名称 (拖拽图标即可排序)</th>
                   <th className="py-5 px-8 text-zinc-400 text-[10px] font-black uppercase tracking-widest text-center">排序 (系列权重 → 单品权重)</th>
                   <th className="py-5 px-8 text-zinc-400 text-[10px] font-black uppercase tracking-widest text-right">管理</th>
                </tr></thead>
                <tbody className="divide-y divide-zinc-50 text-start">
                  {filteredProducts.map((group, index) => (
                    <tr 
                      key={group.slug} 
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}
                      // 🌟 拖拽视觉反馈
                      className={`group transition-colors ${dragOverIndex === index ? 'bg-blue-50 border-t-2 border-[#0071E3]' : 'hover:bg-blue-50/30'}`}
                    >
                      <td className="py-5 px-8 flex items-center gap-5 text-start">
                        {/* 🌟 拖拽手柄 */}
                        <div className="cursor-grab text-zinc-300 hover:text-[#0071E3] active:cursor-grabbing p-2 -ml-4">
                           <FaGripVertical />
                        </div>
                        <div className="w-16 h-20 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-100 flex-shrink-0 shadow-sm"><img src={group.global.image || 'https://via.placeholder.com/298x397'} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" /></div>
                        <div>
                           <div className="font-black text-[14px] text-[#1D1D1F] mb-1.5 leading-none">{group.langs['1']?.name || '未命名'}</div>
                           <div className="text-[10px] text-zinc-400 flex items-center gap-2">
                             <span className="bg-blue-50 text-[#0071E3] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter border border-blue-100">{group.global.series || '无系列'}</span>
                             <span className="font-mono text-zinc-300">/ {group.slug}</span>
                           </div>
                        </div>
                      </td>
                      <td className="py-5 px-8 text-center text-[10px] font-mono font-black text-zinc-300">
                        <span className="text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-md" title="系列权重">{seriesList.find(s=>s.name===group.global.series)?.order || 0}</span>
                        <span className="mx-2 text-zinc-200">→</span>
                        {/* 提示此权重支持拖动修改 */}
                        <span className="text-[#0071E3] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md cursor-help" title="单品权重 (可上下拖拽修改)">{group.global.order || 0}</span>
                      </td>
                      <td className="py-5 px-8 text-right">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-2 text-start">
                          <button onClick={() => handleEdit(group)} className="w-10 h-10 flex items-center justify-center text-[#0071E3] bg-blue-50 hover:bg-[#0071E3] hover:text-white rounded-xl transition-all shadow-sm"><FaEdit /></button>
                          <button onClick={() => handleDelete(group.slug)} className="w-10 h-10 flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-600 hover:text-white rounded-xl transition-all shadow-sm"><FaTrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && <tr><td colSpan="3" className="py-16 text-center text-zinc-400 text-xs font-bold tracking-widest uppercase">该分类下暂无商品数据</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}