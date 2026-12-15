import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto py-12 animate-fade-up">
      <Card className="text-center py-12 px-6 space-y-5">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#F3EFE6] border border-[#E7E0D3] text-[#B91C1C] font-bold text-2xl">
          404
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#141E30]">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#64748B]">
            Maaf, halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/">
            <Button variant="primary">
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Dashboard</span>
            </Button>
          </Link>
          <Link to="/books">
            <Button variant="secondary">
              <BookOpen className="w-4 h-4" />
              <span>Pilih Buku</span>
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
