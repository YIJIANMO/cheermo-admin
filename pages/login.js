import { useState } from 'react';
import Head from 'next/head';
import { FaLock, FaUser, FaArrowRight, FaSpinner } from 'react-icons/fa';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
    });
    const data = await res.json();
    if (data.success) window.location.href = '/';
    else { setError(data.message); setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center font-sans selection:bg-[#0071E3] selection:text-white relative overflow-hidden">
      <Head><title>安全登录 | CheermoOS</title></Head>
      
      {/* 极简背景光晕 */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob"></div>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-2000"></div>

      <div className="relative bg-white/60 backdrop-blur-2xl p-12 rounded-[40px] shadow-2xl border border-white/50 w-full max-w-md z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black tracking-tighter text-[#1D1D1F] mb-2">Cheermo<span className="text-[#0071E3]">OS</span></h1>
          <p className="text-gray-500 font-bold text-sm">全球业务数据控制中心</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && <div className="bg-red-50 text-red-500 text-xs font-bold p-3 rounded-xl text-center">{error}</div>}
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400"><FaUser /></div>
            <input required type="text" placeholder="管理员账号" value={form.username} onChange={e => setForm({...form, username: e.target.value})} className="w-full bg-white/50 border border-gray-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-[#0071E3] focus:border-transparent outline-none transition-all" />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400"><FaLock /></div>
            <input required type="password" placeholder="管理密码" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full bg-white/50 border border-gray-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-[#0071E3] focus:border-transparent outline-none transition-all" />
          </div>

          <button type="submit" disabled={loading} className={`w-full py-4 rounded-2xl font-black text-white text-sm flex justify-center items-center gap-2 transition-all shadow-lg ${loading ? 'bg-gray-400' : 'bg-[#0071E3] hover:bg-blue-600 hover:scale-[1.02]'}`}>
            {loading ? <FaSpinner className="animate-spin text-xl" /> : <>登 录 系 统 <FaArrowRight /></>}
          </button>
        </form>
      </div>
    </div>
  );
}
