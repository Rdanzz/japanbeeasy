import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Languages,
  SlidersHorizontal,
  RotateCcw,
  Menu,
  X,
  Trash2,
} from 'lucide-react';

export function KotobaLogo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group">
      <div className="w-9 h-9 rounded-xl bg-[#141E30] flex items-center justify-center shadow-xs group-hover:bg-[#1E2D47] transition-colors">
        <span className="font-jp text-[#FAF8F4] text-base font-bold tracking-tight">
          語
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-base font-bold tracking-tight text-[#141E30]">
          Kotoba<span className="text-[#B91C1C]">Quest</span>
        </span>
        <span className="text-[10px] font-medium tracking-wider uppercase text-[#6B7280] mt-0.5">
          Minna no Nihongo
        </span>
      </div>
    </Link>
  );
}

export default function Navbar({
  reviewCount = 0,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onOpenResetModal,
}) {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/books', label: 'Pilih Buku', icon: BookOpen },
    { to: '/vocabulary', label: 'Kosakata', icon: Languages },
    { to: '/quiz/setup', label: 'Setup Quiz', icon: SlidersHorizontal },
    {
      to: '/review',
      label: 'Review Salah',
      icon: RotateCcw,
      badge: reviewCount > 0 ? reviewCount : null,
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F4]/90 backdrop-blur-md border-b border-[#E7E0D3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-[#141E30] hover:bg-[#F3EFE6] transition-colors cursor-pointer"
            aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <KotobaLogo />
        </div>

        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Navigasi Utama"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-[#141E30] text-[#FAF8F4] shadow-xs'
                      : 'text-[#3B475C] hover:bg-[#F3EFE6] hover:text-[#141E30]'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-[#B91C1C] text-white leading-none">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenResetModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] border border-transparent hover:border-[#FECACA] transition-colors cursor-pointer"
            title="Reset progress belajar"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Progress</span>
          </button>
        </div>
      </div>
    </header>
  );
}
