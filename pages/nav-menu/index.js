import { useState, useEffect } from 'react';
import Head from 'next/head';
import Sidebar from '../../components/Sidebar';
import { FaSitemap, FaPlus, FaTrash, FaArrowUp, FaArrowDown, FaSpinner, FaRobot, FaSave, FaLink } from 'react-icons/fa';

const LANGUAGES = [
  { id: '1', code: 'ZH', bingCode: 'zh-Hans', name: '中文' }, 
  { id: '2', code: 'EN', bingCode: 'en', name: 'EN' }, 
  { id: '3', code: 'RU', bingCode: 'ru', name: 'RU' }, 
  { id: '4', code: 'ES', bingCode: 'es', name: 'ES' }, 
  { id: '5', code: 'AR', bingCode: 'ar', name: 'AR' }, 
  { id: '6', code: 'JA', bingCode: 'ja', name: 'JA' }, 
  { id: '7', code: 'TR', bingCode: 'tr', name: 'TR' }
];

const INITIAL_NAV = [
  { title: '漆面保护膜', link: '/products/ppf' },
  { title: '汽车窗膜', link: '/products/window' },
  { title: '改色膜', link: '/products/color' },
  { title: '建筑膜', link: '/products/arch' },
  { title: '3D选色中心', link: '/color-center' },
  { title: '新闻中心', link: '/news' },
  { title: '关于工厂', link: '/about' },
  { title: '联系我们', link: '/contact' }
];

export default function NavMenu() {
  const [loading, setLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeLang, setActiveLang] = useState('1');

  // 初始化基础结构
  const emptyGlobal = { items: INITIAL_NAV.map(n => ({ link: n.link })) };
  const emptyLang = LANGUAGES.reduce((acc, l) => {
    acc[l.id] = { items: INITIAL_NAV.map(n => ({ title: l.id === '1' ? n.title : '' })) };
    return acc;
  }, {});

  const [globalData, setGlobalData] = useState(emptyGlobal);
  const [langData, setLangData] = useState(emptyLang);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch('/api/blocks/smart?key=nav_menu');
        const json = await res.json();
        
        // 🌟 修复逻辑：只有数据库真正有内容时才覆盖默认值
        if (json.success && json.data && json.data.globalData) {
          const lg = json.data.globalData;
          setGlobalData(lg);
          
          if (json.data.langData) {
            const ll = json.data.langData;
            const ml = {};
            LANGUAGES.forEach(l => {
              // 如果某个语言在库里不存在，则创建一个对齐长度的空数组
              let items = ll[l.id]?.items || Array(lg.items.length).fill({ title: '' });
              // 再次强制长度对齐，防止增删后的位移
              while (items.length < lg.items.length) items.push({ title: '' });
              ml[l.id] = { items };
            });
            setLangData(ml);
          }
        }
      } catch (e) {
        console.error("加载导航数据失败", e);
      }
    };
    loadData();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/blocks/smart', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ key: 'nav_menu', globalData, langData }) 
      });
      const result = await res.json();
      if(result.success) alert('✅ 导航栏数据已持久化到数据库！');
      else alert('❌ 保存失败');
    } catch (e) {
      alert('❌ 网络请求失败');
    }
    setLoading(false);
  };

  const autoTranslate = async () => {
    const zhItems = langData['1'].items;
    if (zhItems.every(i => !i.title)) return alert("请先填写中文菜单名称");
    
    setIsTranslating(true);
    const newLang = { ...langData };

    // 串行翻译，确保稳定性
    for (let i = 1; i < LANGUAGES.length; i++) {
      const target = LANGUAGES[i];
      const translatedItems = [...newLang[target.id].items];

      for (let j = 0; j < globalData.items.length; j++) {
        const textToTrans = zhItems[j]?.title;
        if (textToTrans) {
          try {
            const res = await fetch('/api/translate', { 
              method: 'POST', 
              headers: { 'Content-Type': 'application/json' }, 
              body: JSON.stringify({ texts: { t: textToTrans }, targetLang: target.bingCode }) 
            });
            const json = await res.json();
            if (json.success) translatedItems[j] = { title: json.data.t };
          } catch (e) {}
        }
      }
      newLang[target.id] = { items: translatedItems };
    }
    
    setLangData({...newLang});
    setIsTranslating(false);
    alert('✅ AI 翻译已完成预览，请点击“保存”同步到数据库。');
  };

  const addItem = () => {
    setGlobalData({ items: [...globalData.items, { link: '' }] });
    const newLang = { ...langData };
    LANGUAGES.forEach(l => {
      newLang[l.id].items.push({ title: '' });
    });
    setLangData(newLang);
  };

  const removeItem = (index) => {
    if(!confirm("确定删除该菜单项？")) return;
    const newG = { ...globalData };
    newG.items.splice(index, 1);
    setGlobalData(newG);
    const newL = { ...langData };
    LANGUAGES.forEach(l => {
      newL[l.id].items.splice(index, 1);
    });
    setLangData(newL);
  };

  const moveItem = (index, direction) => {
    if ((direction === -1 && index === 0) || (direction === 1 && index === globalData.items.length - 1)) return;
    const swap = (arr, i, j) => { const res = [...arr]; [res[i], res[j]] = [res[j], res[i]]; return res; };
    
    setGlobalData({ ...globalData, items: swap(globalData.items, index, index + direction) });
    const newL = { ...langData };
    LANGUAGES.forEach(l => {
      newL[l.id].items = swap(newL[l.id].items, index, index + direction);
    });
    setLangData(newL);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-[#1D1D1F] font-sans text-sm selection:bg-[#0071E3] selection:text-white">
      <Head><title>导航管理 | CheermoOS</title></Head>
      <Sidebar />
      <div className="flex-1 overflow-y-auto h-screen relative">
        <div className="max-w-4xl mx-auto px-8 pb-20">
          
          <div className="sticky top-0 z-50 bg-[#F5F5F7] pt-8 pb-4">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-black text-[#1D1D1F]">主导航栏管理</h1>
                <p className="text-gray-500 text-xs mt-1">配置前台 7 国语言菜单名称与链接地址</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={addItem} className="px-5 py-2.5 bg-white border border-gray-200 text-[#1D1D1F] rounded-xl font-bold flex items-center gap-2 hover:bg-gray-50 transition-all shadow-sm">
                  <FaPlus/> 新增
                </button>
                <button onClick={handleSave} disabled={loading} className="px-8 py-2.5 bg-[#0071E3] text-white rounded-xl font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-all">
                  {loading ? <FaSpinner className="animate-spin" /> : <FaSave/>} 保存更改
                </button>
              </div>
            </div>

            <div className="flex gap-2 border-b border-gray-200 pb-2 overflow-x-auto">
              {LANGUAGES.map(l => (
                <button key={l.id} onClick={()=>setActiveLang(l.id)} className={`px-6 py-2 rounded-xl font-bold text-xs transition-all ${activeLang === l.id ? 'bg-[#1D1D1F] text-white shadow-md' : 'bg-white text-gray-500 hover:bg-gray-200 border border-gray-200'}`}>
                  {l.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-b-3xl rounded-tr-3xl shadow-sm border border-gray-100 mt-2 mb-8">
            <div className="p-5 bg-blue-50/50 flex justify-between items-center border-b border-gray-100 rounded-t-3xl">
               <span className="text-xs font-bold text-gray-600">正在编辑：<span className="text-[#0071E3] text-sm ml-1 font-black">{LANGUAGES.find(l=>l.id===activeLang).name}</span></span>
               {activeLang === '1' && (
                 <button onClick={autoTranslate} disabled={isTranslating} className="text-[11px] bg-[#0071E3] text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-sm">
                   {isTranslating ? <FaSpinner className="animate-spin"/> : <FaRobot/>} AI多国语言翻译
                 </button>
               )}
            </div>

            <div className="p-8">
               <div className="space-y-4">
                 {globalData.items.map((item, i) => (
                   <div key={i} className="flex items-center gap-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100 hover:border-[#0071E3]/30 transition-all group">
                     <div className="flex flex-col gap-1 text-gray-300">
                        <button onClick={()=>moveItem(i, -1)} disabled={i===0} className="hover:text-[#0071E3] disabled:opacity-20"><FaArrowUp className="text-[10px]"/></button>
                        <button onClick={()=>moveItem(i, 1)} disabled={i===globalData.items.length-1} className="hover:text-[#0071E3] disabled:opacity-20"><FaArrowDown className="text-[10px]"/></button>
                     </div>
                     
                     <div className="flex-1 grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">菜单名</label>
                          <input placeholder="例如：产品中心" value={langData[activeLang]?.items[i]?.title||''} onChange={e => { const newLang = {...langData}; newLang[activeLang].items[i].title = e.target.value; setLangData({...newLang}); }} className="w-full px-4 py-2.5 text-[13px] font-bold rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-[#0071E3]/20 bg-white" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">跳转链接</label>
                          <div className="relative flex items-center">
                            <FaLink className="absolute left-3 text-gray-300 text-xs"/>
                            <input placeholder="/products/ppf" value={item.link} onChange={e => { const newGlobal = {...globalData}; newGlobal.items[i].link = e.target.value; setGlobalData({...newGlobal}); }} className="w-full pl-9 pr-4 py-2.5 text-[12px] font-mono text-blue-600 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-[#0071E3]/20 bg-white" />
                          </div>
                        </div>
                     </div>

                     <button onClick={()=>removeItem(i)} className="mt-5 text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100">
                       <FaTrash/>
                     </button>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
