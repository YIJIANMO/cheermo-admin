import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import { FaCloudUploadAlt, FaSave, FaArrowLeft } from 'react-icons/fa';

export default function EditProduct() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    if (id) {
      fetch(`/api/products/${id}`)
        .then(res => res.json())
        .then(res => {
          if(res.success) {
            setFormData(res.data);
            setPreview(res.data.image);
          }
        });
    }
  }, [id]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) router.push('/products');
    else alert('更新失败');
    setLoading(false);
  };

  if (!formData) return <AdminLayout><div className="p-20 text-center font-bold text-zinc-400">数据加载中...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-12">
        <button onClick={() => router.back()} className="flex items-center gap-3 text-zinc-400 hover:text-zinc-950 font-black transition-colors uppercase text-[10px] tracking-widest">
          <FaArrowLeft /> 返回列表
        </button>
        <div className="text-right">
           <h2 className="text-2xl font-black tracking-tight text-zinc-900">编辑产品详情</h2>
           <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1">ID: {id}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-32">
        <div className="lg:col-span-7 space-y-10">
          <section className="bg-white p-12 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-b border-zinc-50 pb-6">基本内容修改</h3>
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">型号 ID</label>
                <input type="text" value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600 uppercase" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">系列</label>
                <input type="text" value={formData.series} onChange={(e)=>setFormData({...formData, series: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">产品显示名称</label>
              <input type="text" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">描述</label>
              <textarea rows="5" value={formData.desc} onChange={(e)=>setFormData({...formData, desc: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-medium outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600 resize-none" />
            </div>
          </section>

          <section className="bg-white p-12 rounded-[3rem] border border-zinc-100 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 mb-8">更换产品图片</h3>
            <div className="relative group cursor-pointer border-2 border-dashed border-zinc-100 rounded-[2.5rem] p-3 transition-all hover:border-blue-600 overflow-hidden bg-zinc-50/50">
               <input type="file" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
               <div className="relative h-80 w-full">
                  <img src={preview} className="w-full h-full object-cover rounded-[2rem]" alt="" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold uppercase tracking-widest">点击更换新图片</div>
               </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-10">
          <section className="bg-zinc-950 p-12 rounded-[3rem] shadow-2xl text-white space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-500 mb-4">技术参数修改</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
               <SpecField label="总厚度" value={formData.thickness} onChange={(v)=>setFormData({...formData, thickness: v})} dark />
               <SpecField label="VLT" value={formData.vlt} onChange={(v)=>setFormData({...formData, vlt: v})} dark />
               <SpecField label="IRR" value={formData.irr} onChange={(v)=>setFormData({...formData, irr: v})} dark />
               <SpecField label="UV" value={formData.uv} onChange={(v)=>setFormData({...formData, uv: v})} dark />
               <SpecField label="疏水性能" value={formData.hydro} onChange={(v)=>setFormData({...formData, hydro: v})} dark />
               <SpecField label="修复类型" value={formData.repair} onChange={(v)=>setFormData({...formData, repair: v})} dark />
               <SpecField label="质保年限" value={formData.warranty} onChange={(v)=>setFormData({...formData, warranty: v})} dark />
               <SpecField label="规格" value={formData.size} onChange={(v)=>setFormData({...formData, size: v})} dark />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all mt-12">
              {loading ? '保存中...' : <><FaSave /> 确认修改</>}
            </button>
          </section>
        </div>
      </form>
    </AdminLayout>
  );
}

function SpecField({ label, value, onChange, dark = false }) {
  return (
    <div className="space-y-3">
      <label className={`text-[9px] font-black uppercase tracking-[0.1em] ml-1 ${dark ? 'text-zinc-500' : 'text-zinc-400'}`}>{label}</label>
      <input type="text" value={value} onChange={(e)=>onChange(e.target.value)} 
             className={`w-full border-none rounded-xl p-4 text-xs font-bold outline-none transition-all
             ${dark ? 'bg-zinc-900 text-white focus:ring-1 focus:ring-blue-600' : 'bg-zinc-50 text-zinc-900 ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600'}`} />
    </div>
  );
}
