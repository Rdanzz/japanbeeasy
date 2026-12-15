import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';
import Button from './components/common/Button';
import Dashboard from './pages/Dashboard';
import BookSelection from './pages/BookSelection';
import ChapterSelection from './pages/ChapterSelection';
import QuizSetup from './pages/QuizSetup';
import QuizPage from './pages/QuizPage';
import QuizResult from './pages/QuizResult';
import VocabularyList from './pages/VocabularyList';
import VocabularyReview from './pages/VocabularyReview';
import NotFound from './pages/NotFound';
import { useProgressState } from './hooks/useLocalStorage';
import { useQuiz } from './hooks/useQuiz';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const {
    progress,
    accuracy,
    updateUserName,
    saveCompletedQuiz,
    toggleMastered,
    resetProgress,
  } = useProgressState();

  const {
    session,
    elapsedSeconds,
    startQuiz,
    submitMultipleChoice,
    submitTypingAnswer,
    nextQuestion,
    abandonQuiz,
  } = useQuiz(saveCompletedQuiz);

  const reviewCount = useMemo(() => {
    const masteredSet = new Set(
      (progress.masteredVocabulary || []).map(String)
    );
    return Object.keys(progress.incorrectVocabulary || {}).filter(
      (id) => !masteredSet.has(String(id))
    ).length;
  }, [progress.incorrectVocabulary, progress.masteredVocabulary]);

  const handleConfirmReset = () => {
    abandonQuiz();
    resetProgress();
    setIsResetModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#141E30]">
      <ScrollToTop />

      <Navbar
        reviewCount={reviewCount}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        onOpenResetModal={() => setIsResetModalOpen(true)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          reviewCount={reviewCount}
          totalQuizzes={progress.totalQuizzes}
          accuracy={accuracy}
          onOpenResetModal={() => setIsResetModalOpen(true)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
            <Routes>
              <Route
                path="/"
                element={
                  <Dashboard
                    progress={progress}
                    accuracy={accuracy}
                    reviewCount={reviewCount}
                    onUpdateUserName={updateUserName}
                  />
                }
              />
              <Route
                path="/books"
                element={<BookSelection progress={progress} />}
              />
              <Route
                path="/books/:bookId"
                element={<ChapterSelection progress={progress} />}
              />
              <Route path="/vocabulary" element={<VocabularyList />} />
              <Route
                path="/quiz/setup"
                element={<QuizSetup onStartQuiz={startQuiz} />}
              />
              <Route
                path="/quiz"
                element={
                  <QuizPage
                    session={session}
                    elapsedSeconds={elapsedSeconds}
                    onSelectOption={submitMultipleChoice}
                    onSubmitTyping={submitTypingAnswer}
                    onNextQuestion={nextQuestion}
                    onAbandonQuiz={abandonQuiz}
                  />
                }
              />
              <Route
                path="/quiz/result"
                element={<QuizResult onRetryQuiz={startQuiz} />}
              />
              <Route
                path="/review"
                element={
                  <VocabularyReview
                    progress={progress}
                    onToggleMastered={toggleMastered}
                  />
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </div>

      {/* Confirmation Modal for Reset Progress */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141E30]/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="w-full max-w-md bg-white border border-[#E7E0D3] rounded-2xl p-6 shadow-xl space-y-5 animate-fade-up">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2
                  id="reset-modal-title"
                  className="text-lg font-bold text-[#141E30]"
                >
                  Reset Semua Progress?
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Tindakan ini akan menghapus seluruh riwayat quiz, progres bab, skor akurasi, dan daftar kosakata review secara permanen dari penyimpanan browser.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsResetModalOpen(false)}
              >
                Batal
              </Button>
              <Button variant="accent" size="sm" onClick={handleConfirmReset}>
                Ya, Reset Progress
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
