import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import { FaCloudUploadAlt, FaSave, FaArrowLeft } from 'react-icons/fa';

export default function EditNews() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    if (id) {
      fetch(`/api/news/${id}`)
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
    const res = await fetch(`/api/news/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) router.push('/news');
    else alert('更新失败');
    setLoading(false);
  };

  if (!formData) return <AdminLayout><div className="p-20 text-center font-bold text-zinc-400">数据加载中...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-12">
        <button onClick={() => router.back()} className="flex items-center gap-3 text-zinc-400 hover:text-zinc-950 font-black transition-colors uppercase text-[10px] tracking-widest">
          <FaArrowLeft /> 返回动态列表
        </button>
        <div className="text-right">
           <h2 className="text-2xl font-black tracking-tight text-zinc-900">编辑新闻动态</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-32">
        <div className="lg:col-span-8 space-y-10">
          <section className="bg-white p-12 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-b border-zinc-50 pb-6">文章内容修改</h3>
            
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">URL 后缀 (Slug)</label>
                <input type="text" value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600 lowercase" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">新闻标题</label>
              <input type="text" value={formData.title} onChange={(e)=>setFormData({...formData, title: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-bold outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">内容摘要</label>
              <textarea rows="3" value={formData.excerpt} onChange={(e)=>setFormData({...formData, excerpt: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-medium outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600 resize-none" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">正文内容</label>
              <textarea rows="15" value={formData.content} onChange={(e)=>setFormData({...formData, content: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-medium outline-none ring-1 ring-zinc-100 focus:ring-2 focus:ring-blue-600 leading-relaxed no-scrollbar" />
            </div>
          </section>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <section className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 mb-8">更换新闻封面</h3>
            <div className="relative group cursor-pointer border-2 border-dashed border-zinc-100 rounded-[2.5rem] p-3 transition-all hover:border-blue-600 overflow-hidden bg-zinc-50/50">
               <input type="file" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
               <div className="relative h-60 w-full">
                  <img src={preview} className="w-full h-full object-cover rounded-[2rem]" alt="" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold uppercase tracking-widest rounded-[2rem]">更换封面</div>
               </div>
            </div>
            
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all mt-10">
              {loading ? '保存中...' : <><FaSave /> 确认修改</>}
            </button>
          </section>
        </div>
      </form>
    </AdminLayout>
  );
}
