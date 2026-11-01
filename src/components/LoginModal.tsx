import React, { useState } from 'react';
import { User } from '../types';
import { X, Lock, Mail, User as UserIcon, Phone, CheckCircle2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  users: User[];
  initialMode?: 'login' | 'register';
}

export const LoginModal: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onLogin, 
  onRegister, 
  users,
  initialMode = 'login' 
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  
  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Register fields
  const [fullname, setFullname] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      setError('Email hoặc mật khẩu không chính xác!');
      return;
    }
    if (user.status === 'locked') {
      setError('Tài khoản đã bị khóa do vi phạm quy định.');
      return;
    }
    onLogin(user);
    onClose();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!fullname.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword.trim()) {
      setError('Vui lòng điền đầy đủ tất cả các trường!');
      return;
    }

    if (regPassword.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    if (regPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }

    const existingUser = users.find((u) => u.email.toLowerCase() === regEmail.trim().toLowerCase());
    if (existingUser) {
      setError('Email này đã được đăng ký trên hệ thống. Vui lòng chuyển sang Đăng nhập!');
      return;
    }

    const newUser: User = {
      id: Date.now(),
      fullname: fullname.trim(),
      email: regEmail.trim().toLowerCase(),
      phone: regPhone.trim(),
      role: 'customer',
      status: 'active',
    };

    onRegister(newUser);
    onLogin(newUser);
    setSuccessMsg('Đăng ký tài khoản thành công!');
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative text-stone-100 my-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="flex items-baseline justify-center mb-1">
            <span className="text-3xl font-black text-red-600 font-['Teko'] uppercase">SPORT</span>
            <span className="text-3xl font-black text-white font-['Teko'] uppercase">STORE</span>
          </div>
          <h2 className="text-base font-bold text-white">
            {mode === 'login' ? 'Đăng Nhập Tài Khoản' : 'Đăng Ký Tài Khoản Khách Hàng'}
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            {mode === 'login'
              ? 'Đăng nhập để đặt hàng, quản lý đơn và nhận ưu đãi'
              : 'Tạo tài khoản mới nhanh chóng để mua sắm đồ thể thao'}
          </p>
        </div>

        {/* Tab chuyển đổi Đăng Nhập / Đăng Ký */}
        <div className="grid grid-cols-2 p-1 bg-stone-950 border border-stone-800 rounded-xl mb-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-lg transition cursor-pointer text-center ${
              mode === 'login'
                ? 'bg-red-600 text-white shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Đăng Nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-lg transition cursor-pointer text-center ${
              mode === 'register'
                ? 'bg-red-600 text-white shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Đăng Ký Mới
          </button>
        </div>

        {error && (
          <div className="p-2.5 bg-red-600/20 border border-red-500/40 text-red-300 text-xs rounded-xl mb-4">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {mode === 'login' ? (
          /* FORM ĐĂNG NHẬP */
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-stone-300 font-semibold block mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="Nhập địa chỉ email của bạn..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Mật khẩu</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-red-900/30"
            >
              Đăng Nhập
            </button>

            <div className="text-center pt-2">
              <span className="text-stone-400">Chưa có tài khoản? </span>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="text-red-400 hover:text-red-300 font-bold hover:underline cursor-pointer"
              >
                Đăng ký ngay
              </button>
            </div>
          </form>
        ) : (
          /* FORM ĐĂNG KÝ TÀI KHOẢN MỚI */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="text-stone-300 font-semibold block mb-1">Họ và tên *</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn Nam"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Địa chỉ Email *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Số điện thoại *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  placeholder="0912 345 678"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-stone-300 font-semibold block mb-1">Mật khẩu *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Tối thiểu 6 ký tự"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-2 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-stone-300 font-semibold block mb-1">Nhập lại MK *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Khớp mật khẩu"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-2 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-red-900/30 mt-2"
            >
              Đăng Ký Tài Khoản
            </button>

            <div className="text-center pt-2">
              <span className="text-stone-400">Đã có tài khoản? </span>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="text-red-400 hover:text-red-300 font-bold hover:underline cursor-pointer"
              >
                Đăng nhập ngay
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
