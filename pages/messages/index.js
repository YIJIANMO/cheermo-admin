import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Sidebar from '../../components/Sidebar';
import { FaInbox, FaChartLine, FaBox, FaNewspaper, FaCog, FaSignOutAlt, FaTrash, FaCheck, FaEye, FaDownload } from "react-icons/fa";

export default function MessagesManager() {
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [viewMsg, setViewMsg] = useState(null);

  // 🌟 修复：CSV 导出加入了 Region 字段，并兼容了 message/content 字段
  const exportCSV = () => {
    let csv = "Name,Email,Phone,Region,Company,Content,Date\n";
    messages.forEach(m => {
      const textContent = (m.message || m.content || '').replace(/"/g, '""');
      csv += `"${m.name}","${m.email}","${m.phone || ''}","${m.region || ''}","${m.company || ''}","${textContent}","${new Date(m.createdAt).toLocaleString()}"\n`;
    });
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = "inquiries.csv"; document.body.appendChild(link);
    link.click(); document.body.removeChild(link);
  };
  
  const fetchMessages = async () => {
    const res = await fetch('/api/messages/smart'); const json = await res.json();
    if (json.success) { setMessages(json.data); setUnreadCount(json.unreadCount); }
  };
  useEffect(() => { fetchMessages(); }, []);

  const handleRead = async (id) => {
    await fetch('/api/messages/smart', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchMessages(); setViewMsg(messages.find(m => m._id === id));
  };

  const handleDelete = async (id) => {
    if (confirm('确认删除该留言？')) { await fetch(`/api/messages/smart?id=${id}`, { method: 'DELETE' }); fetchMessages(); setViewMsg(null); }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex text-[#1D1D1F] font-sans">
      <Head><title>留言收件箱 | CheermoOS</title></Head>
      <Sidebar />
      <div className="flex-1 p-10 flex gap-6 h-screen">
        <div className="w-1/3 bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100"><div className="flex justify-between items-center"><h2 className="text-xl font-black">收件箱</h2><button onClick={exportCSV} className="text-[10px] bg-green-50 text-green-600 px-2 py-1 rounded flex items-center gap-1"><FaDownload/> 导出CSV</button></div><p className="text-gray-500 text-sm mt-1">{unreadCount} 条未读留言</p></div>
          <div className="flex-1 overflow-y-auto">
            {messages.map(m => (
              <div key={m._id} onClick={() => handleRead(m._id)} className={`p-5 border-b border-gray-50 cursor-pointer transition-colors ${viewMsg?._id === m._id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                <div className="flex justify-between items-start mb-1">
                  <h3 className={`font-bold ${!m.isRead ? 'text-[#1D1D1F]' : 'text-gray-500'}`}>{m.name}</h3>
                  {!m.isRead && <span className="w-2 h-2 bg-[#0071E3] rounded-full mt-1.5"></span>}
                </div>
                {/* 🌟 左侧列表展示地区 */}
                <p className="text-xs text-gray-400 mb-2 truncate">{m.region ? `[${m.region}] ` : ''}{m.email}</p>
                <p className="text-sm text-gray-600 line-clamp-2">{m.message || m.content}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 overflow-y-auto">
          {viewMsg ? (
            <div>
              <div className="flex justify-between items-start mb-8 pb-6 border-b border-gray-100">
                <div>
                  <h2 className="text-3xl font-black mb-2">{viewMsg.name}</h2>
                  <p className="text-gray-500 font-bold">{viewMsg.email} | {viewMsg.phone}</p>
                  {/* 🌟 详情页展示地区 */}
                  <p className="text-gray-400 text-sm mt-1">
                    地区: <span className="text-[#1D1D1F] font-bold mr-4">{viewMsg.region || '未填写'}</span> 
                    公司: <span className="text-[#1D1D1F]">{viewMsg.company || '未填写'}</span>
                  </p>
                </div>
                <button onClick={() => handleDelete(viewMsg._id)} className="text-red-500 bg-red-50 p-3 rounded-full hover:bg-red-100 transition-colors"><FaTrash /></button>
              </div>
              {/* 🌟 兼容展示 message 或 content */}
              <div className="bg-[#F5F5F7] p-6 rounded-2xl text-gray-700 leading-relaxed whitespace-pre-wrap">{viewMsg.message || viewMsg.content}</div>
              <div className="mt-6 text-xs text-gray-400 font-bold">留言时间: {new Date(viewMsg.createdAt).toLocaleString()}</div>
            </div>
          ) : (<div className="h-full flex flex-col items-center justify-center text-gray-400"><FaInbox className="text-6xl mb-4 opacity-20" /><p className="font-bold">点击左侧列表查看留言详情</p></div>)}
        </div>
      </div>
    </div>
  );
}
