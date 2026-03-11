import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import { FaCloudUploadAlt, FaSave, FaArrowLeft, FaPlus, FaTrash, FaInfoCircle, FaSitemap } from 'react-icons/fa';

export default function NewProduct() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', slug: '', language: '1', category: '1', series: '', desc: '', image: '',
    specs: [{ name: '', value: '' }] 
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    const data = new FormData();
    data.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: data });
    const result = await res.json();
    setFormData({ ...formData, image: result.url });
  };

  const addSpec = () => setFormData({ ...formData, specs: [...formData.specs, { name: '', value: '' }] });
  const updateSpec = (index, field, val) => {
    const newSpecs = [...formData.specs];
    newSpecs[index][field] = val;
    setFormData({ ...formData, specs: newSpecs });
  };
  const removeSpec = (index) => {
    const newSpecs = formData.specs.filter((_, i) => i !== index);
    setFormData({ ...formData, specs: newSpecs });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const cleanedData = {
      ...formData,
      specs: formData.specs.filter(s => s.name.trim() !== '' && s.value.trim() !== '')
    };
    
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanedData)
    });
    if (res.ok) router.push('/products');
    else alert('发布失败');
    setLoading(false);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => router.back()} className="flex items-center gap-3 text-zinc-400 hover:text-zinc-950 font-black transition-colors uppercase text-[10px] tracking-widest">
          <FaArrowLeft /> 返回产品列表
        </button>
        <h2 className="text-2xl font-black tracking-tight text-zinc-900">发布新产品</h2>
      </div>

      <div className="bg-blue-50/50 border border-blue-100 rounded-[2rem] p-8 mb-10 flex flex-col md:flex-row gap-8 items-start">
         <div className="bg-blue-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
            <FaSitemap className="text-xl" />
         </div>
         <div className="flex-1">
            <h3 className="text-sm font-black text-blue-900 uppercase tracking-widest mb-3 flex items-center gap-2">
               <FaInfoCircle /> 运营发布指引 (必读)
            </h3>
            <p className="text-xs font-medium text-blue-800/70 leading-relaxed mb-4">
               请务必准确选择“目标语言”和“所属分类”，否则前台页面将无法读取到该商品。<br/>
               例如：你想在英文版的 PPF 页面显示商品，请选择 <b>[ 英语 (EN) ]</b> + <b>[ 漆面保护膜 (PPF) ]</b>。
            </p>
            <div className="flex flex-wrap gap-3">
               <span className="bg-white text-blue-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm uppercase tracking-widest">分类 1 = PPF (漆面保护膜)</span>
               <span className="bg-white text-blue-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm uppercase tracking-widest">分类 2 = Window (汽车隔热膜)</span>
               <span className="bg-white text-blue-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm uppercase tracking-widest">分类 3 = Arch (建筑膜)</span>
               <span className="bg-white text-blue-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm uppercase tracking-widest">分类 4 = Color (改色膜)</span>
            </div>
         </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-32">
        <div className="lg:col-span-7 space-y-10">
          <section className="bg-white p-12 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-b border-zinc-50 pb-6">1. 核心定位 (决定产品显示在哪里)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-zinc-50 p-6 rounded-3xl border border-zinc-200/50">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">🎯 目标语言</label>
                <select value={formData.language} onChange={(e)=>setFormData({...formData, language: e.target.value})} className="w-full bg-white border border-zinc-200 rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600 shadow-sm">
                  <option value="1">中文 (ZH)</option><option value="2">英语 (EN)</option>
                  <option value="3">俄语 (RU)</option><option value="4">西班牙语 (ES)</option>
                  <option value="5">土耳其语 (TR)</option><option value="6">阿拉伯语 (AR)</option>
                  <option value="7">日语 (JA)</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">📂 所属分类</label>
                <select value={formData.category} onChange={(e)=>setFormData({...formData, category: e.target.value})} className="w-full bg-white border border-zinc-200 rounded-2xl p-5 text-sm font-black text-blue-600 outline-none focus:ring-2 focus:ring-blue-600 shadow-sm">
                  <option value="1">漆面保护膜 (PPF)</option>
                  <option value="2">汽车隔热膜 (Window)</option>
                  <option value="3">建筑膜 (Arch)</option>
                  <option value="4">改色膜 (Color)</option>
                </select>
              </div>
            </div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-b border-zinc-50 pb-6 pt-4">2. 基本内容</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">型号 ID (URL后缀)</label>
                <input type="text" placeholder="例如: s70" required value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600 lowercase" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">所属系列 (用于分组)</label>
                <input type="text" placeholder="例如: 幻影系列" value={formData.series} onChange={(e)=>setFormData({...formData, series: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">产品名称</label>
              <input type="text" required value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">简短描述</label>
              <textarea rows="4" value={formData.desc} onChange={(e)=>setFormData({...formData, desc: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600 resize-none" />
            </div>
          </section>
          <section className="bg-white p-12 rounded-[3rem] border border-zinc-100 shadow-sm">
             <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 mb-8">产品主图</h3>
             <div className="relative group cursor-pointer border-2 border-dashed border-zinc-100 rounded-[2.5rem] p-3 hover:border-blue-600 bg-zinc-50/50">
               <input type="file" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
               {preview ? (
                 <img src={preview} className="w-full h-80 object-cover rounded-[2rem]" alt="" />
               ) : (
                 <div className="h-80 flex flex-col items-center justify-center text-zinc-300">
                    <FaCloudUploadAlt className="text-4xl mb-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">点击上传</span>
                 </div>
               )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-10">
          <section className="bg-zinc-950 p-12 rounded-[3rem] shadow-2xl text-white space-y-8">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
               <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">自定义技术参数</h3>
               <button type="button" onClick={addSpec} className="text-[10px] bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors">
                 <FaPlus /> 添加参数
               </button>
            </div>
            <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl text-xs text-zinc-400 font-medium leading-relaxed mb-4">
              💡 <b>智能提取提示:</b> 如果你在左边输入 <b>"厚度"</b> 或 <b>"Thickness"</b>，或者输入 <b>"透光"</b> 或 <b>"VLT"</b>，系统会自动将其提取并悬浮显示在产品图片上！
            </div>
            <div className="space-y-4">
               {formData.specs.map((spec, index) => (
                 <div key={index} className="flex gap-3 items-center bg-zinc-900 p-3 rounded-2xl border border-zinc-800">
                    <input type="text" placeholder="参数名 (如: VLT)" value={spec.name} onChange={(e) => updateSpec(index, 'name', e.target.value)}
                           className="w-1/3 bg-transparent border-none text-xs font-bold text-zinc-300 outline-none placeholder:text-zinc-600" />
                    <div className="w-[1px] h-6 bg-zinc-800"></div>
                    <input type="text" placeholder="参数值 (如: 70%)" value={spec.value} onChange={(e) => updateSpec(index, 'value', e.target.value)}
                           className="flex-1 bg-transparent border-none text-xs font-bold text-white outline-none placeholder:text-zinc-600" />
                    <button type="button" onClick={() => removeSpec(index)} className="w-8 h-8 flex items-center justify-center text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                       <FaTrash />
                    </button>
                 </div>
               ))}
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-3 hover:bg-blue-500 mt-12 transition-all">
              {loading ? '处理中...' : <><FaSave /> 立即发布商品</>}
            </button>
          </section>
        </div>
      </form>
    </AdminLayout>
  );
}
