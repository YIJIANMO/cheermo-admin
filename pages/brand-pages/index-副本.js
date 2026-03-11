import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Sidebar from '../../components/Sidebar';
import { FaBuilding, FaMapMarkedAlt, FaImage, FaUpload, FaSpinner, FaRobot, FaSave } from 'react-icons/fa';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const LANGUAGES = [{ id: '1', code: 'ZH', bingCode: 'zh-Hans', name: '中文' }, { id: '2', code: 'EN', bingCode: 'en', name: 'EN' }, { id: '3', code: 'RU', bingCode: 'ru', name: 'RU' }, { id: '4', code: 'ES', bingCode: 'es', name: 'ES' }, { id: '5', code: 'AR', bingCode: 'ar', name: 'AR' }, { id: '6', code: 'JA', bingCode: 'ja', name: 'JA' }, { id: '7', code: 'TR', bingCode: 'tr', name: 'TR' }];

const Uploader = ({ url, onUpload, placeholder }) => {
  const [uploading, setUploading] = useState(false); const fileRef = useRef(null);
  const handleUpload = async (e) => {
    const file = e.target.files[0]; if(!file) return; setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try { const res = await fetch('/api/upload', {method:'POST', body:fd}); const json = await res.json(); if(json.success) onUpload(json.url); } catch(err){}
    setUploading(false); e.target.value='';
  };
  return (
    <div className="relative cursor-pointer h-24 bg-[#F5F5F7] rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden mb-2" onClick={()=>fileRef.current?.click()}>
      <input type="file" accept="image/*" ref={fileRef} onChange={handleUpload} className="hidden" />
      {uploading ? <FaSpinner className="animate-spin text-[#0071E3] text-xl" /> : (url ? <img src={url} className="w-full h-full object-cover"/> : <div className="text-gray-400 flex flex-col items-center"><FaUpload className="mb-1 text-lg"/><span className="text-[10px]">{placeholder}</span></div>)}
    </div>
  );
};

export default function BrandPages() {
  const [loading, setLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeLang, setActiveLang] = useState('1');

  // 🌟 修复点 1：定义完整的初始骨架，防止初次渲染时深度读取 undefined
  const defaultGlobal = { 
    factory: { banner: '', gallery: ['', '', ''] }, 
    contact: { banner: '', mapIframe: '' } 
  };
  const defaultLang = LANGUAGES.reduce((acc, l) => {
    acc[l.id] = { factory: { title: '', content: '' }, contact: { title: '', desc: '' } }; return acc;
  }, {});

  const [globalData, setGlobalData] = useState(defaultGlobal);
  const [langData, setLangData] = useState(defaultLang);

  useEffect(() => {
    fetch('/api/blocks/smart?key=brand_pages').then(res=>res.json()).then(json => {
      if(json.success && json.data) {
        // 🌟 修复点 2：加载数据时进行深度合并，确保数据库缺少字段时使用默认空值填充
        const g = json.data.globalData || {};
        setGlobalData({
          factory: { ...defaultGlobal.factory, ...(g.factory || {}) },
          contact: { ...defaultGlobal.contact, ...(g.contact || {}) }
        });
        
        if(json.data.langData) {
          const l = json.data.langData;
          const mergedLang = {};
          LANGUAGES.forEach(lang => {
            mergedLang[lang.id] = {
              factory: { ...defaultLang[lang.id].factory, ...(l[lang.id]?.factory || {}) },
              contact: { ...defaultLang[lang.id].contact, ...(l[lang.id]?.contact || {}) }
            };
          });
          setLangData(mergedLang);
        }
      }
    });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    // 🌟 修复点 3：使用之前确认过的智能 API 路径进行保存
    await fetch('/api/blocks/smart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: 'brand_pages', globalData, langData }) });
    setLoading(false); alert('✅ 企业单页数据更新成功！');
  };

  const autoTranslate = async () => {
    setIsTranslating(true); const newLang = { ...langData };
    for (let i = 1; i < LANGUAGES.length; i++) {
      const target = LANGUAGES[i];
      try {
        const res = await fetch('/api/translate', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ texts: { fTitle: langData['1'].factory.title, cTitle: langData['1'].contact.title, cDesc: langData['1'].contact.desc }, targetLang: target.bingCode }) });
        const json = await res.json();
        if(json.success) {
          newLang[target.id].factory.title = json.data.fTitle;
          newLang[target.id].contact.title = json.data.cTitle; newLang[target.id].contact.desc = json.data.cDesc;
        }
      } catch(e){}
    }
    setLangData({...newLang}); setIsTranslating(false); alert('✅ 基础字段翻译完成！');
  };

  const quillModules = { toolbar: [[{ 'header': [1, 2, 3, false] }], ['bold', 'italic'], [{'list': 'ordered'}, {'list': 'bullet'}], ['clean']] };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-[#1D1D1F] font-sans text-sm selection:bg-[#0071E3] selection:text-white">
      <Head><title>品牌单页 | CheermoOS</title><link rel="stylesheet" href="https://unpkg.com/react-quill@1.3.3/dist/quill.snow.css" /></Head><Sidebar />
      <div className="flex-1 p-8 overflow-y-auto h-screen no-scrollbar">
        <div className="max-w-6xl mx-auto pb-20">
          <div className="flex justify-between items-center mb-6">
            <div><h1 className="text-2xl font-black">品牌单页配置</h1><p className="text-gray-500 text-xs">关于工厂与联系我们界面的深度定制</p></div>
            <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-[#0071E3] text-white rounded-lg font-bold flex items-center gap-2 transition-all hover:bg-blue-600 shadow-lg">{loading ? <FaSpinner className="animate-spin" /> : <FaSave/>} 保存单页</button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
            <div className="flex bg-[#F5F5F7] p-2 gap-2 border-b border-gray-100">{LANGUAGES.map(l => <button key={l.id} onClick={()=>setActiveLang(l.id)} className={`px-5 py-2 rounded-lg font-bold text-xs transition-all ${activeLang === l.id ? 'bg-white text-[#0071E3] shadow-sm' : 'text-gray-500 hover:bg-gray-200'}`}>{l.name}</button>)}</div>
            <div className="p-4 bg-blue-50/50 flex justify-between items-center border-b border-gray-100">
               <span className="text-xs font-bold text-gray-500">当前正在编辑: <span className="text-[#0071E3]">{LANGUAGES.find(l=>l.id===activeLang)?.name}</span> 界面</span>
               {activeLang === '1' && <button onClick={autoTranslate} disabled={isTranslating} className="text-[11px] bg-[#0071E3]/10 text-[#0071E3] px-3 py-1.5 rounded-md font-bold flex items-center gap-1 hover:bg-[#0071E3]/20 transition-colors">{isTranslating ? <FaSpinner className="animate-spin"/> : <FaRobot/>} AI多国语言翻译</button>}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-0 text-start">
              {/* 关于工厂 */}
              <div className="p-8 border-r border-gray-100">
                <h2 className="text-lg font-black mb-6 flex items-center gap-2"><FaBuilding className="text-[#0071E3]"/> 关于工厂 (Factory)</h2>
                <div className="space-y-4">
                  {/* 🌟 修复点 4：使用可选链访问，确保不崩溃 */}
                  <div><label className="text-xs font-bold text-gray-500 mb-1 block">顶部 Banner (全球通用)</label><Uploader url={globalData.factory?.banner} onUpload={url => setGlobalData({...globalData, factory: {...globalData.factory, banner: url}})} placeholder="工厂页头图" /></div>
                  <div><label className="text-xs font-bold text-gray-500 mb-1 block">页面标题</label><input value={langData[activeLang]?.factory?.title || ''} onChange={e=>setLangData({...langData, [activeLang]: {...langData[activeLang], factory: {...langData[activeLang].factory, title: e.target.value}}})} className="w-full border border-gray-200 rounded-lg p-2.5 outline-none font-bold focus:border-[#0071E3]" /></div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">详细实力介绍 (富文本)</label>
                    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white"><ReactQuill theme="snow" value={langData[activeLang]?.factory?.content || ''} onChange={val=>setLangData({...langData, [activeLang]: {...langData[activeLang], factory: {...langData[activeLang].factory, content: val}}})} modules={quillModules} className="h-40 pb-10" /></div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block mt-4">工厂环境图集 (全球通用)</label>
                    <div className="grid grid-cols-3 gap-2">{(globalData.factory?.gallery || []).map((url, i) => <Uploader key={i} url={url} onUpload={newUrl => { const g = [...globalData.factory.gallery]; g[i]=newUrl; setGlobalData({...globalData, factory: {...globalData.factory, gallery: g}}); }} placeholder={`环境图 ${i+1}`} />)}</div>
                    <button onClick={() => setGlobalData({...globalData, factory: {...globalData.factory, gallery: [...(globalData.factory?.gallery || []), '']}})} className="w-full text-xs text-[#0071E3] bg-blue-50 py-2 rounded-lg font-bold hover:bg-blue-100 transition-colors">+ 增加环境图</button>
                  </div>
                </div>
              </div>

              {/* 联系我们 */}
              <div className="p-8">
                <h2 className="text-lg font-black mb-6 flex items-center gap-2"><FaMapMarkedAlt className="text-[#0071E3]"/> 联系我们 (Contact Us)</h2>
                <div className="space-y-4">
                  <div><label className="text-xs font-bold text-gray-500 mb-1 block">顶部 Banner (全球通用)</label><Uploader url={globalData.contact?.banner} onUpload={url => setGlobalData({...globalData, contact: {...globalData.contact, banner: url}})} placeholder="联系页头图" /></div>
                  <div><label className="text-xs font-bold text-gray-500 mb-1 block">页面标题</label><input value={langData[activeLang]?.contact?.title || ''} onChange={e=>setLangData({...langData, [activeLang]: {...langData[activeLang], contact: {...langData[activeLang].contact, title: e.target.value}}})} className="w-full border border-gray-200 rounded-lg p-2.5 outline-none font-bold focus:border-[#0071E3]" /></div>
                  <div><label className="text-xs font-bold text-gray-500 mb-1 block">引导描述文案</label><textarea rows="3" value={langData[activeLang]?.contact?.desc || ''} onChange={e=>setLangData({...langData, [activeLang]: {...langData[activeLang], contact: {...langData[activeLang].contact, desc: e.target.value}}})} className="w-full border border-gray-200 rounded-lg p-2.5 outline-none focus:border-[#0071E3]"></textarea></div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Google / Baidu 地图嵌入代码 (Iframe)</label>
                    <textarea rows="6" value={globalData.contact?.mapIframe || ''} onChange={e=>setGlobalData({...globalData, contact: {...globalData.contact, mapIframe: e.target.value}})} placeholder='<iframe src="..." ...></iframe>' className="w-full bg-gray-900 text-green-400 font-mono text-xs rounded-lg p-3 outline-none border-none"></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
