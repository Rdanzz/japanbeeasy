import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  BookMarked,
  Languages,
  SlidersHorizontal,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { KotobaLogo } from './Navbar';

export default function Sidebar({
  isOpen,
  onClose,
  reviewCount = 0,
  totalQuizzes = 0,
  accuracy = 0,
  onOpenResetModal,
}) {
  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/books', label: 'Pilih Buku', icon: BookOpen, end: true },
    { to: '/books/minna-1', label: 'Minna I (Bab 1–25)', icon: BookMarked },
    { to: '/books/minna-2', label: 'Minna II (Bab 26–50)', icon: BookMarked },
    { to: '/vocabulary', label: 'Daftar Kosakata', icon: Languages },
    { to: '/quiz/setup', label: 'Konfigurasi Quiz', icon: SlidersHorizontal },
    {
      to: '/review',
      label: 'Review Kosakata',
      icon: RotateCcw,
      badge: reviewCount > 0 ? reviewCount : null,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-5 bg-[#FAF8F4] lg:bg-transparent">
      <div className="space-y-6">
        <div className="flex items-center justify-between lg:hidden pb-4 border-b border-[#E7E0D3]">
          <KotobaLogo />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F3EFE6] cursor-pointer"
            aria-label="Tutup sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Navigasi Belajar
          </p>
          <nav className="space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-white text-[#141E30] border border-[#E7E0D3] shadow-xs'
                        : 'text-[#475569] hover:bg-[#F3EFE6]/80 hover:text-[#141E30] border border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`w-4 h-4 ${
                            isActive ? 'text-[#B91C1C]' : 'text-[#64748B]'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== null && item.badge !== undefined && (
                        <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#B91C1C]/10 text-[#B91C1C]">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 rounded-2xl bg-[#F3EFE6]/80 border border-[#E7E0D3]">
          <p className="text-xs font-semibold text-[#141E30] mb-3">
            Ringkasan Sesi
          </p>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[#475569]">
              <span>Quiz Selesai</span>
              <span className="font-semibold text-[#141E30]">{totalQuizzes}</span>
            </div>
            <div className="flex items-center justify-between text-[#475569]">
              <span>Akurasi Global</span>
              <span className="font-semibold text-[#141E30]">{accuracy}%</span>
            </div>
            <div className="flex items-center justify-between text-[#475569]">
              <span>Perlu Review</span>
              <span className="font-semibold text-[#B91C1C]">{reviewCount} kata</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E7E0D3]">
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenResetModal();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#E7E0D3] hover:border-[#FECACA] transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset Semua Progress</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#E7E0D3]/80 bg-[#FAF8F4]">
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-[#141E30]/35 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#FAF8F4] border-r border-[#E7E0D3] shadow-xl z-50">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
