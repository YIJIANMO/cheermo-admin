import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { FaEnvelope, FaEnvelopeOpen, FaTrash, FaInbox } from 'react-icons/fa';

export default function Inquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInquiries = () => {
    setLoading(true);
    fetch('/api/inquiries').then(res => res.json()).then(res => {
      setInquiries(res.data || []);
      setLoading(false);
    });
  };

  useEffect(() => { fetchInquiries(); }, []);

  const handleStatusChange = async (id, currentStatus) => {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    await fetch(`/api/inquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchInquiries();
  };

  const handleDelete = async (id) => {
    if (confirm('确定要彻底删除这条客户留言吗？')) {
      await fetch(`/api/inquiries/${id}`, { method: 'DELETE' });
      fetchInquiries();
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-10">
        <div>
           <h2 className="text-2xl font-black text-zinc-900 tracking-tight">客户询盘 (Leads)</h2>
           <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-2">全球客户合作意向收集中心</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl border border-zinc-100 shadow-sm flex items-center gap-3">
           <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
           <span className="text-xs font-black uppercase tracking-widest text-zinc-500">
             未读消息: {inquiries.filter(i => i.status === 'unread').length}
           </span>
        </div>
      </div>

      <div className="space-y-6 min-h-[50vh]">
        {loading ? (
          <div className="text-center py-20 text-zinc-400 font-bold text-xs tracking-widest">加载数据中...</div>
        ) : inquiries.length === 0 ? (
          <div className="bg-white rounded-[3rem] border border-zinc-100 p-20 flex flex-col items-center justify-center text-zinc-300">
             <FaInbox className="text-5xl mb-6" />
             <span className="font-bold text-xs uppercase tracking-widest text-zinc-400">收件箱为空，暂无新客户留言</span>
          </div>
        ) : (
          inquiries.map((msg) => (
            <div key={msg._id} className={`p-8 rounded-[2.5rem] border transition-all ${msg.status === 'unread' ? 'bg-white border-blue-100 shadow-xl shadow-blue-900/5' : 'bg-zinc-50 border-zinc-100 opacity-70 hover:opacity-100'}`}>
              <div className="flex flex-col lg:flex-row justify-between gap-8">
                 <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                       {msg.status === 'unread' ? <FaEnvelope className="text-blue-500 text-xl" /> : <FaEnvelopeOpen className="text-zinc-400 text-xl" />}
                       <h3 className="text-lg font-black text-zinc-900">{msg.name} <span className="text-xs font-bold text-zinc-400 ml-2 tracking-widest uppercase">/ {msg.company || '个人客户'}</span></h3>
                    </div>
                    <div className="flex gap-6 text-xs font-bold text-zinc-500 mb-6 tracking-wide">
                       <a href={`mailto:${msg.email}`} className="hover:text-blue-600 transition-colors">Email: {msg.email}</a>
                       {msg.phone && <span>Tel: {msg.phone}</span>}
                    </div>
                    <div className="bg-zinc-100/50 p-6 rounded-2xl text-sm font-medium text-zinc-700 leading-relaxed border border-zinc-100">
                       {msg.message}
                    </div>
                 </div>
                 <div className="flex lg:flex-col items-end justify-between lg:justify-start gap-4 border-t lg:border-t-0 lg:border-l border-zinc-100 pt-6 lg:pt-0 lg:pl-8">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                       {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex gap-3 mt-auto">
                       <button onClick={() => handleStatusChange(msg._id, msg.status)} className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${msg.status === 'unread' ? 'bg-zinc-900 text-white hover:bg-zinc-800' : 'bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900'}`}>
                          {msg.status === 'unread' ? '标记为已读' : '标记为未读'}
                       </button>
                       <button onClick={() => handleDelete(msg._id)} className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm">
                          <FaTrash />
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}
