import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { FaImages, FaTrash, FaCopy, FaCheck } from 'react-icons/fa';

export default function MediaLibrary() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  const fetchMedia = () => {
    setLoading(true);
    fetch('/api/media').then(res => res.json()).then(res => {
      setMedia(res.data || []);
      setLoading(false);
    });
  };

  useEffect(() => { fetchMedia(); }, []);

  const handleDelete = async (fileName) => {
    if (confirm(`确定要彻底从服务器硬盘删除图片 [${fileName}] 吗？如果产品中使用了该图片将无法显示！`)) {
      await fetch('/api/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName })
      });
      fetchMedia();
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedId(url);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-10">
        <div>
           <h2 className="text-2xl font-black text-zinc-900 tracking-tight">服务器图库 (Media)</h2>
           <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-2">完全物理本地化的资源总库</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl border border-zinc-100 shadow-sm flex items-center gap-3">
           <span className="text-xs font-black uppercase tracking-widest text-zinc-500">已存储文件: {media.length}</span>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-sm min-h-[60vh]">
        {loading ? (
           <div className="text-center py-20 text-zinc-400 font-bold text-xs tracking-widest">扫描硬盘中...</div>
        ) : media.length === 0 ? (
           <div className="flex flex-col items-center justify-center py-32 text-zinc-300">
              <FaImages className="text-6xl mb-6" />
              <span className="font-bold text-xs uppercase tracking-widest text-zinc-400">硬盘中暂无图片，请在产品页上传</span>
           </div>
        ) : (
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
             {media.map((file) => (
               <div key={file.name} className="group relative rounded-[2rem] overflow-hidden border border-zinc-100 bg-zinc-50 aspect-square shadow-sm hover:shadow-xl hover:border-blue-500 transition-all">
                 <img src={file.url} alt="" className="w-full h-full object-cover" />
                 
                 <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 backdrop-blur-sm">
                    <button onClick={() => handleCopy(file.url)} className="bg-white/10 hover:bg-blue-600 text-white w-12 h-12 rounded-full flex items-center justify-center transition-colors shadow-lg">
                       {copiedId === file.url ? <FaCheck /> : <FaCopy />}
                    </button>
                    <button onClick={() => handleDelete(file.name)} className="bg-white/10 hover:bg-red-500 text-white w-12 h-12 rounded-full flex items-center justify-center transition-colors shadow-lg">
                       <FaTrash />
                    </button>
                 </div>
                 <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10">
                    <p className="text-white text-[9px] font-medium truncate tracking-widest">{file.name}</p>
                 </div>
               </div>
             ))}
           </div>
        )}
      </div>
    </AdminLayout>
  );
}
