import { useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../components/AdminLayout';
import { FaCloudUploadAlt, FaSave, FaArrowLeft } from 'react-icons/fa';

export default function NewNews() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [formData, setFormData] = useState({
    title: '', slug: '', language: '1', excerpt: '', content: '', image: ''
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) router.push('/news');
    else alert('发布失败');
    setLoading(false);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-12">
        <button onClick={() => router.back()} className="flex items-center gap-3 text-zinc-400 hover:text-zinc-950 font-black transition-colors uppercase text-[10px] tracking-widest">
          <FaArrowLeft /> 返回动态列表
        </button>
        <div className="text-right">
           <h2 className="text-2xl font-black tracking-tight text-zinc-900">发布新闻动态</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-32">
        <div className="lg:col-span-8 space-y-10">
          <section className="bg-white p-10 md:p-12 rounded-[3rem] border border-zinc-100 shadow-sm space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 border-b border-zinc-50 pb-6">文章内容配置</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">目标语言 (7国语种)</label>
                <select value={formData.language} onChange={(e)=>setFormData({...formData, language: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600">
                  <option value="1">中文 (ZH)</option>
                  <option value="2">英语 (EN)</option>
                  <option value="3">俄语 (RU)</option>
                  <option value="4">西班牙语 (ES)</option>
                  <option value="5">土耳其语 (TR)</option>
                  <option value="6">阿拉伯语 (AR)</option>
                  <option value="7">日语 (JA)</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">URL 后缀 (Slug)</label>
                <input type="text" required value={formData.slug} onChange={(e)=>setFormData({...formData, slug: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600 lowercase" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">新闻标题</label>
              <input type="text" required value={formData.title} onChange={(e)=>setFormData({...formData, title: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-600" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">内容摘要</label>
              <textarea rows="3" value={formData.excerpt} onChange={(e)=>setFormData({...formData, excerpt: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-4 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600 resize-none" />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">正文内容 (支持 HTML)</label>
              <textarea rows="15" required value={formData.content} onChange={(e)=>setFormData({...formData, content: e.target.value})} className="w-full bg-zinc-50 border-none rounded-2xl p-5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600 leading-relaxed no-scrollbar" />
            </div>
          </section>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <section className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600 mb-8">新闻封面图</h3>
            <div className="relative group cursor-pointer border-2 border-dashed border-zinc-100 rounded-[2.5rem] p-3 hover:border-blue-600 bg-zinc-50/50">
               <input type="file" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
               {preview ? (
                 <img src={preview} className="w-full h-60 object-cover rounded-[2rem]" alt="" />
               ) : (
                 <div className="h-60 flex flex-col items-center justify-center text-zinc-300">
                    <FaCloudUploadAlt className="text-4xl mb-4" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">上传封面图</span>
                 </div>
               )}
            </div>
            
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[11px] flex items-center justify-center gap-3 hover:bg-emerald-500 mt-10">
              {loading ? '正在发布...' : <><FaSave /> 立即发布文章</>}
            </button>
          </section>
        </div>
      </form>
    </AdminLayout>
  );
}
