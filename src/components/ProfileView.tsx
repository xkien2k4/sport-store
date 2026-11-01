import React, { useState } from 'react';
import { User } from '../types';
import { UserCheck, Key, Shield, Check, Mail, Phone, User as UserIcon, LogOut } from 'lucide-react';

interface Props {
  currentUser: User;
  onUpdateUser: (updated: Partial<User>) => void;
  onLogout?: () => void;
}

export const ProfileView: React.FC<Props> = ({ currentUser, onUpdateUser, onLogout }) => {
  const [fullname, setFullname] = useState(currentUser.fullname);
  const [phone, setPhone] = useState(currentUser.phone);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({ fullname, phone });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      alert('Mật khẩu mới phải từ 6 ký tự trở lên.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    alert('Đổi mật khẩu thành công!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-2 border-b border-stone-800 pb-4">
        <UserCheck className="w-6 h-6 text-red-500" />
        <h1 className="text-xl font-bold text-white uppercase tracking-tight">
          Thông Tin Tài Khoản
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form thông tin cá nhân */}
        <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-stone-800 pb-2">
            <UserIcon className="w-4 h-4 text-red-500" /> Hồ Sơ Người Dùng
          </h2>

          {savedSuccess && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" /> Cập nhật thông tin thành công!
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            <div>
              <label className="text-stone-300 font-semibold block mb-1">Địa chỉ Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
                <input
                  type="email"
                  value={currentUser.email}
                  disabled
                  className="w-full bg-stone-950/60 border border-stone-800 text-xs text-stone-400 rounded-xl pl-9 pr-3 py-2.5 cursor-not-allowed"
                />
              </div>
              <span className="text-[10px] text-stone-400 mt-1 block">Email cố định dùng để đăng nhập</span>
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Họ và tên</label>
              <input
                type="text"
                required
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Số điện thoại</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Vai trò</label>
              <span className="inline-block px-3 py-1 bg-stone-800 text-amber-400 text-xs font-mono font-bold rounded-lg uppercase">
                {currentUser.role}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Lưu Thay Đổi
            </button>
          </form>
        </div>

        {/* Form đổi mật khẩu */}
        <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-stone-800 pb-2">
            <Key className="w-4 h-4 text-red-500" /> Đổi Mật Khẩu
          </h2>

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div>
              <label className="text-stone-300 font-semibold block mb-1">Mật khẩu hiện tại</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Mật khẩu mới</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="text-stone-300 font-semibold block mb-1">Xác nhận mật khẩu mới</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full bg-stone-950 border border-stone-700 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Cập Nhật Mật Khẩu
            </button>
          </form>
        </div>
      </div>

      {/* Quản lý đăng xuất */}
      {onLogout && (
        <div className="p-5 rounded-2xl bg-stone-900 border border-red-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <LogOut className="w-4 h-4 text-red-500" /> Đăng Xuất Khỏi Tài Khoản
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Đăng xuất phiên làm việc hiện tại ({currentUser.email}) khỏi trình duyệt
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full sm:w-auto px-5 py-2.5 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <LogOut className="w-4 h-4" /> Đăng Xuất Ngay
          </button>
        </div>
      )}
    </div>
  );
};
