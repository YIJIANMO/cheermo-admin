import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Sidebar from '../../components/Sidebar';
import { 
  FaGlobe, FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaLinkedin, FaWhatsapp, FaTiktok, 
  FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaClock, FaCode, FaInfoCircle, FaSpinner, FaRobot, FaSave, 
  FaListUl, FaLink, FaTrash, FaPlus, FaArrowUp, FaArrowDown 
} from 'react-icons/fa';

const LANGUAGES = [
  { id: '1', name: '中文', code: 'ZH', bingCode: 'zh-Hans' }, 
  { id: '2', name: 'EN', code: 'EN', bingCode: 'en' }, 
  { id: '3', name: 'RU', code: 'RU', bingCode: 'ru' }, 
  { id: '4', name: 'ES', code: 'ES', bingCode: 'es' }, 
  { id: '5', name: 'AR', code: 'AR', bingCode: 'ar' }, 
  { id: '6', name: 'JA', code: 'JA', bingCode: 'ja' }, 
  { id: '7', name: 'TR', code: 'TR', bingCode: 'tr' }
];

const DEFAULT_FOOTER_COL1 = ["漆面保护膜", "汽车窗膜", "建筑玻璃膜", "TPU 基材"];
const DEFAULT_FOOTER_COL2 = ["关于工厂", "物流动态", "可持续发展", "经销商门户"];

export default function SettingsManager() {
  const [loading, setLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeLang, setActiveLang] = useState('1');

  const [globalData, setGlobalData] = useState({ 
    email: '', phone: '', address: '', workingHours: '',
    facebook: '', instagram: '', twitter: '', youtube: '', linkedin: '', whatsapp: '', tiktok: '',
    googleAnalytics: '', facebookPixel: '',
    footerCol1Links: DEFAULT_FOOTER_COL1.map(() => ({ url: '#' })),
    footerCol2Links: DEFAULT_FOOTER_COL2.map(() => ({ url: '#' }))
  });

  const [langData, setLangData] = useState(LANGUAGES.reduce((a, l) => ({ 
    ...a, [l.id]: { 
      siteName: l.id === '1' ? 'Cheermo' : '', 
      seoTitle: '', seoDesc: '', copyright: '© 2024 CHEERMO INC.',
      footerCol1Title: l.id === '1' ? '产品系列' : '',
      footerCol2Title: l.id === '1' ? '企业信息' : '',
      footerCol1Items: DEFAULT_FOOTER_COL1.map(t => ({ label: l.id === '1' ? t : '' })),
      footerCol2Items: DEFAULT_FOOTER_COL2.map(t => ({ label: l.id === '1' ? t : '' }))
    } 
  }), {}));

  useEffect(() => {
    fetch('/api/settings/smart?t=' + Date.now()).then(res=>res.json()).then(json => {
      if(json.success && json.data) {
        const config = json.data;
        const lg = config.globalData || {};
        setGlobalData(prev => ({ ...prev, ...lg }));
        if (config.langData) {
          const ll = config.langData;
          const newLang = {}; 
          LANGUAGES.forEach(l => { 
            const savedLang = ll[l.id] || {};
            let c1Items = savedLang.footerCol1Items || Array(lg.footerCol1Links?.length || 4).fill({ label: '' });
            let c2Items = savedLang.footerCol2Items || Array(lg.footerCol2Links?.length || 4).fill({ label: '' });
            newLang[l.id] = { 
              siteName: savedLang.siteName || (l.id === '1' ? lg.siteName || 'Cheermo' : ''), 
              seoTitle: savedLang.seoTitle || '', 
              seoDesc: savedLang.seoDesc || '',
              copyright: savedLang.copyright || '© 2024 CHEERMO INC.',
              footerCol1Title: savedLang.footerCol1Title || '',
              footerCol2Title: savedLang.footerCol2Title || '',
              footerCol1Items: c1Items,
              footerCol2Items: c2Items
            }; 
          });
          setLangData(newLang);
        }
      }
    });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    await fetch('/api/settings/smart', { 
      method: 'POST', headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ globalData, langData }) 
    });
    setLoading(false); alert('✅ 配置保存成功！');
  };

  const autoTranslate = async () => {
    const zh = langData['1']; 
    if (!zh.seoTitle && !zh.footerCol1Title) return alert("请先填写中文内容作为基准");
    setIsTranslating(true); const newLang = { ...langData };
    for (let i = 1; i < LANGUAGES.length; i++) {
      const target = LANGUAGES[i];
      const texts = { sn: zh.siteName, st: zh.seoTitle, sd: zh.seoDesc, cr: zh.copyright, c1t: zh.footerCol1Title, c2t: zh.footerCol2Title };
      zh.footerCol1Items.forEach((item, idx) => { if(item.label) texts[`c1i_${idx}`] = item.label; });
      zh.footerCol2Items.forEach((item, idx) => { if(item.label) texts[`c2i_${idx}`] = item.label; });
      try {
        const res = await fetch('/api/translate', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ texts, targetLang: target.bingCode }) });
        const json = await res.json(); 
        if (json.success) {
          newLang[target.id] = { ...newLang[target.id], siteName: json.data.sn, seoTitle: json.data.st, seoDesc: json.data.sd, copyright: json.data.cr, footerCol1Title: json.data.c1t, footerCol2Title: json.data.c2t };
          newLang[target.id].footerCol1Items = zh.footerCol1Items.map((_, idx) => ({ label: json.data[`c1i_${idx}`] || '' }));
          newLang[target.id].footerCol2Items = zh.footerCol2Items.map((_, idx) => ({ label: json.data[`c2i_${idx}`] || '' }));
        }
      } catch (e) {}
    }
    setLangData({...newLang}); setIsTranslating(false); alert('✅ 翻译完成！');
  };

  const addFooterItem = (col) => {
    const gKey = `footerCol${col}Links`;
    const lKey = `footerCol${col}Items`;
    setGlobalData({ ...globalData, [gKey]: [...globalData[gKey], { url: '' }] });
    const newLang = { ...langData };
    LANGUAGES.forEach(l => { newLang[l.id][lKey].push({ label: '' }); });
    setLangData(newLang);
  };

  const removeFooterItem = (col, idx) => {
    const gKey = `footerCol${col}Links`;
    const lKey = `footerCol${col}Items`;
    const newGlobal = { ...globalData }; newGlobal[gKey].splice(idx, 1); setGlobalData(newGlobal);
    const newLang = { ...langData }; LANGUAGES.forEach(l => { newLang[l.id][lKey].splice(idx, 1); }); setLangData(newLang);
  };

  const moveFooterItem = (col, index, direction) => {
    const gKey = `footerCol${col}Links`;
    const lKey = `footerCol${col}Items`;
    const swap = (arr, i, j) => { const res = [...arr]; [res[i], res[j]] = [res[j], res[i]]; return res; };
    setGlobalData({ ...globalData, [gKey]: swap(globalData[gKey], index, index + direction) });
    const newLang = { ...langData };
    LANGUAGES.forEach(l => { newLang[l.id][lKey] = swap(newLang[l.id][lKey], index, index + direction); });
    setLangData(newLang);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-[#1D1D1F] font-sans text-sm">
      <Head><title>全局控制中心 | CheermoOS</title></Head>
      <Sidebar />
      <div className="flex-1 overflow-y-auto h-screen no-scrollbar">
        <div className="max-w-[1500px] mx-auto px-8 pb-20">
          
          <div className="sticky top-0 z-50 bg-[#F5F5F7] pt-8 pb-4 mb-8 border-b border-gray-200/50 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black text-[#1D1D1F]">系统全局配置</h1>
              <p className="text-gray-500 text-xs mt-1 font-medium">管理品牌联络方式、多语言 SEO 与页脚链接矩阵</p>
            </div>
            <button onClick={handleSave} disabled={loading} className="px-8 py-3 bg-[#0071E3] text-white rounded-xl font-bold flex items-center gap-2 shadow-lg hover:scale-105 transition-all">
              {loading ? <FaSpinner className="animate-spin" /> : <FaSave/>} 保存更改
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            
            <div className="xl:col-span-3 space-y-6">
              {/* 🌟 替换原有的图片上传，改为纯文本备注指南 */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-sm font-black mb-4 flex items-center gap-2 text-gray-800"><FaInfoCircle className="text-[#0071E3]"/> LOGO 更换指南</h2>
                <div className="space-y-4 text-[11px] leading-relaxed text-gray-500">
                  <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                    <p className="font-bold text-[#0071E3] mb-1">更换 网站 LOGO：</p>
                    <p>路径：<code className="bg-white px-1 py-0.5 rounded">/public/logo.svg</code></p>
                    <p>格式：建议使用 <span className="font-bold">.svg</span> (矢量) 或 .png</p>
                    <p>尺寸：建议高度 <span className="font-bold">40px - 60px</span></p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                    <p className="font-bold text-gray-700 mb-1">更换 浏览器图标 (Favicon)：</p>
                    <p>路径：<code className="bg-white px-1 py-0.5 rounded">/public/favicon.ico</code></p>
                    <p>尺寸：标准 <span className="font-bold">32x32</span> 像素</p>
                  </div>
                  <p className="px-1 text-[10px] italic">提示：手动在宝塔上传覆盖同名文件后，刷新浏览器缓存即可生效。</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-sm font-black mb-6 flex items-center gap-2 text-gray-800"><FaGlobe className="text-[#0071E3]"/> 联络方式 & 社媒</h2>
                <div className="space-y-4">
                  <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaMapMarkerAlt/> 总部地址</label><input value={globalData.address} onChange={e=>setGlobalData({...globalData, address: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></div>
                  <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaClock/> 工作时间</label><input value={globalData.workingHours} onChange={e=>setGlobalData({...globalData, workingHours: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></div>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="col-span-2"><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaEnvelope/> 官方邮箱</label><input value={globalData.email} onChange={e=>setGlobalData({...globalData, email: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></div>
                    <div className="col-span-2"><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaPhoneAlt/> 客服电话</label><input value={globalData.phone} onChange={e=>setGlobalData({...globalData, phone: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></div>
                    <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaWhatsapp className="text-green-500"/> WhatsApp</label><input value={globalData.whatsapp} onChange={e=>setGlobalData({...globalData, whatsapp: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg" /></div>
                    <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaFacebook className="text-blue-600"/> Facebook</label><input value={globalData.facebook} onChange={e=>setGlobalData({...globalData, facebook: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg" /></div>
                    <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaInstagram className="text-pink-500"/> Instagram</label><input value={globalData.instagram} onChange={e=>setGlobalData({...globalData, instagram: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg" /></div>
                    <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaYoutube className="text-red-600"/> YouTube</label><input value={globalData.youtube} onChange={e=>setGlobalData({...globalData, youtube: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg" /></div>
                    <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaTwitter className="text-blue-400"/> Twitter</label><input value={globalData.twitter} onChange={e=>setGlobalData({...globalData, twitter: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg" /></div>
                    <div><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaLinkedin className="text-blue-700"/> LinkedIn</label><input value={globalData.linkedin} onChange={e=>setGlobalData({...globalData, linkedin: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg" /></div>
                    <div className="col-span-2"><label className="text-[10px] font-bold text-gray-400 mb-1 flex items-center gap-2"><FaTiktok className="text-black"/> TikTok</label><input value={globalData.tiktok} onChange={e=>setGlobalData({...globalData, tiktok: e.target.value})} className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-[#0071E3]/20" /></div>
                  </div>
                </div>
              </div>

              <div className="bg-[#1D1D1F] p-6 rounded-3xl shadow-lg text-white">
                <h2 className="text-sm font-black mb-4 flex items-center gap-2 text-white"><FaCode className="text-yellow-400"/> 追踪代码 (Scripts)</h2>
                <div className="space-y-4">
                  <div><label className="text-[10px] font-bold text-gray-400 mb-2 block uppercase font-mono">Google Analytics</label><input value={globalData.googleAnalytics} onChange={e=>setGlobalData({...globalData, googleAnalytics: e.target.value})} placeholder="G-XXXXXXX" className="w-full bg-black/50 border border-white/10 p-3 rounded-xl outline-none text-green-400 font-mono text-xs" /></div>
                  <div><label className="text-[10px] font-bold text-gray-400 mb-2 block uppercase font-mono">Facebook Pixel</label><input value={globalData.facebookPixel} onChange={e=>setGlobalData({...globalData, facebookPixel: e.target.value})} placeholder="123456789" className="w-full bg-black/50 border border-white/10 p-3 rounded-xl outline-none text-green-400 font-mono text-xs" /></div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-9">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex bg-gray-50 p-2 gap-2 overflow-x-auto border-b border-gray-100">
                  {LANGUAGES.map(lang => (
                    <button key={lang.id} onClick={() => setActiveLang(lang.id)} className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all ${activeLang === lang.id ? 'bg-[#1D1D1F] text-white shadow-md' : 'bg-white text-gray-500 hover:bg-gray-200 border border-gray-200'}`}>
                      {lang.name} {(langData[lang.id].seoTitle || langData[lang.id].footerCol1Title) && ' ✓'}
                    </button>
                  ))}
                </div>

                <div className="p-8">
                  <div className="flex justify-between items-center mb-8 gap-4 border-b border-gray-50 pb-6">
                    <h2 className="text-lg font-black text-gray-800">多语言 SEO 与页脚适配 <span className="ml-2 text-xs text-blue-500 font-medium">({LANGUAGES.find(l=>l.id===activeLang).name} 版)</span></h2>
                    {activeLang === '1' && (
                      <button onClick={autoTranslate} disabled={isTranslating} className="text-[11px] bg-[#0071E3] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-600 transition-all">
                        {isTranslating ? <FaSpinner className="animate-spin"/> : <FaRobot/>} 一键 AI 多国翻译
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">网站名称</label><input value={langData[activeLang].siteName} onChange={e=>{const nl={...langData};nl[activeLang].siteName=e.target.value;setLangData(nl);}} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl text-xs font-bold" /></div>
                    <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">SEO 标题</label><input value={langData[activeLang].seoTitle} onChange={e=>{const nl={...langData};nl[activeLang].seoTitle=e.target.value;setLangData(nl);}} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl text-xs font-bold" /></div>
                    <div className="md:col-span-2 space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">SEO 搜索描述</label><textarea rows="2" value={langData[activeLang].seoDesc} onChange={e=>{const nl={...langData};nl[activeLang].seoDesc=e.target.value;setLangData(nl);}} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl text-xs resize-none"></textarea></div>
                    <div className="md:col-span-2 space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase ml-1">版权声明</label><input value={langData[activeLang].copyright} onChange={e=>{const nl={...langData};nl[activeLang].copyright=e.target.value;setLangData(nl);}} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl text-xs font-mono" /></div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-sm font-black flex items-center gap-2 text-gray-800 border-b border-gray-100 pb-4"><FaListUl className="text-[#0071E3]"/> 页脚链接矩阵配置</h3>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                      {[1, 2].map(col => (
                        <div key={col} className="bg-gray-50/80 rounded-3xl p-6 border border-gray-200/60">
                          <div className="flex justify-between items-center mb-6">
                             <div className="flex-1 max-w-[200px]">
                               <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Column {col} 标题</label>
                               <input value={langData[activeLang][`footerCol${col}Title`]||''} onChange={e=>{const nl={...langData};nl[activeLang][`footerCol${col}Title`]=e.target.value;setLangData(nl);}} className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-black" />
                             </div>
                             <button onClick={()=>addFooterItem(col)} className="text-[11px] bg-white border border-gray-200 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 hover:bg-gray-100 transition-all"><FaPlus/> 增加子项</button>
                          </div>
                          <div className="space-y-4">
                            {globalData[`footerCol${col}Links`].map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-gray-200 hover:border-[#0071E3]/40 transition-all group">
                                <div className="flex flex-col gap-1 text-gray-300">
                                   <button onClick={()=>moveFooterItem(col, idx, -1)} disabled={idx===0} className="hover:text-[#0071E3] disabled:opacity-20"><FaArrowUp className="text-[10px]"/></button>
                                   <button onClick={()=>moveFooterItem(col, idx, 1)} disabled={idx===globalData[`footerCol${col}Links`].length-1} className="hover:text-[#0071E3] disabled:opacity-20"><FaArrowDown className="text-[10px]"/></button>
                                </div>
                                <div className="flex-1 flex flex-row items-center gap-2">
                                   <div className="w-[60%]"><input placeholder="显示文字" value={langData[activeLang][`footerCol${col}Items`][idx]?.label||''} onChange={e=>{const nl={...langData};nl[activeLang][`footerCol${col}Items`][idx].label=e.target.value;setLangData(nl);}} className="w-full bg-gray-50 border border-gray-200 px-3 py-2 rounded-lg text-xs font-bold" /></div>
                                   <div className="w-[40%] relative flex items-center"><FaLink className="absolute left-2.5 text-gray-300 text-[10px]"/><input placeholder="URL" value={item.url} onChange={e=>{const ng={...globalData};ng[`footerCol${col}Links`][idx].url=e.target.value;setGlobalData(ng);}} className="w-full pl-7 pr-2 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[11px] font-mono text-[#0071E3]" /></div>
                                </div>
                                <button onClick={()=>removeFooterItem(col, idx)} className="text-gray-300 hover:text-red-500 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><FaTrash size={12}/></button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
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
