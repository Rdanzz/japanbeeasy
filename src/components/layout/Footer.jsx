import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#E7E0D3] bg-[#FAF8F4] mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#64748B]">
        <div className="space-y-1">
          <p className="font-semibold text-[#141E30]">
            KotobaQuest <span className="font-jp font-normal text-[#64748B]">・ 言葉クエスト</span>
          </p>
          <p>
            Platform latihan kosakata bahasa Jepang berbasis Minna no Nihongo I &amp; II. Seluruh Bab 1–25 Minna I dimuat dari dataset CSV terstruktur.
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/books" className="hover:text-[#141E30] transition-colors">
            Buku
          </Link>
          <Link to="/vocabulary" className="hover:text-[#141E30] transition-colors">
            Kosakata
          </Link>
          <Link to="/quiz/setup" className="hover:text-[#141E30] transition-colors">
            Quiz
          </Link>
          <Link to="/review" className="hover:text-[#141E30] transition-colors">
            Review
          </Link>
        </div>
      </div>
    </footer>
  );
}
