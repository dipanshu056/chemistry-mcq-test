import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BookOpen,
  User,
  Hash,
  GraduationCap,
  ArrowRight,
  Send,
  ShieldCheck,
  Award
} from 'lucide-react';
import { QUESTIONS } from './questions';

// PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL BELOW:
const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbw_gr9iabL6Cm8H6swLlD0DzY1Bg5DKxNzGF-fUChFYDxb5Y7AxzP8o3y1ihIdX6frjYA/exec";

const TIME_PER_QUESTION = 45; // 45 seconds per question

export default function App() {
  const [step, setStep] = useState('register'); // 'register' | 'quiz' | 'submitting' | 'result'
  const [student, setStudent] = useState({
    name: '',
    rollNo: '',
    studentClass: 'Class 10'
  });
  const [agreed, setAgreed] = useState(false);
  const [formError, setFormError] = useState('');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [qIndex]: selectedOptionIndex }
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [score, setScore] = useState(0);
  const [submitStatus, setSubmitStatus] = useState('');

  const submittedRef = useRef(false);

  // Prevent accidental tab close / refresh during active test
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (step === 'quiz') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [step]);

  // 45-second per-question countdown timer
  useEffect(() => {
    if (step !== 'quiz') return;

    if (timeLeft <= 0) {
      if (currentIdx < QUESTIONS.length - 1) {
        setCurrentIdx((prev) => prev + 1);
        setTimeLeft(TIME_PER_QUESTION);
      } else {
        handleFinalSubmit();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [step, timeLeft, currentIdx]);

  const handleStartExam = (e) => {
    e.preventDefault();
    if (!student.name.trim() || !student.rollNo.trim() || !student.studentClass.trim()) {
      setFormError('Please fill in your Full Name, Roll Number, and Class.');
      return;
    }
    if (!agreed) {
      setFormError('Please read and tick the Terms & Conditions checkbox to start.');
      return;
    }

    // Check if this roll number already submitted on this device
    const attemptKey = `skps_chem_attempt_${student.rollNo.trim().toLowerCase()}`;
    if (localStorage.getItem(attemptKey)) {
      setFormError('This Roll Number has already submitted the exam from this device.');
      return;
    }

    setFormError('');
    setCurrentIdx(0);
    setTimeLeft(TIME_PER_QUESTION);
    setStep('quiz');
  };

  const handleSelectOption = (optIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIdx]: optIdx
    }));
  };

  const handleNextQuestion = () => {
    if (currentIdx < QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      handleFinalSubmit();
    }
  };

  const handleFinalSubmit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setStep('submitting');

    let calculatedScore = 0;
    QUESTIONS.forEach((q, idx) => {
      if (answers[idx] === q.answer) {
        calculatedScore += 1;
      }
    });
    setScore(calculatedScore);

    // Mark attempted locally
    const attemptKey = `skps_chem_attempt_${student.rollNo.trim().toLowerCase()}`;
    localStorage.setItem(attemptKey, 'true');

    // Send score to Google Sheet via Apps Script Web App
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
      try {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: student.name.trim(),
            rollNo: student.rollNo.trim(),
            studentClass: student.studentClass.trim(),
            score: calculatedScore,
            total: QUESTIONS.length,
            percentage: ((calculatedScore / QUESTIONS.length) * 100).toFixed(1) + '%'
          })
        });
        setSubmitStatus('Your score has been recorded in the teacher’s result sheet.');
      } catch (err) {
        setSubmitStatus('Score calculated! (Offline/Network warning while syncing sheet)');
      }
    } else {
      setSubmitStatus('Score calculated! (Configure Google Script URL to sync sheet)');
    }

    setStep('result');
  };

  // SCREEN 1: REGISTRATION & TERMS & CONDITIONS
  if (step === 'register') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-indigo-700 text-white p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-indigo-200 font-semibold">
              Sunder Kiran Public School, Khanpur
            </p>
            <h1 className="text-2xl font-bold mt-1">
              Class 10 Chemistry Board MCQ Assessment
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Complete Syllabus (Chapters 1, 2, 3 & 4) • 50 Questions • 50 Marks
            </p>
          </div>

          <form onSubmit={handleStartExam} className="p-6 sm:p-8 space-y-5">
            {formError && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Student Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={student.name}
                  onChange={(e) => setStudent({ ...student, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Roll Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="e.g. 1024"
                    value={student.rollNo}
                    onChange={(e) => setStudent({ ...student, rollNo: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Class & Section <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="e.g. Class 10 - A"
                    value={student.studentClass}
                    onChange={(e) => setStudent({ ...student, studentClass: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Terms & Conditions Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>Exam Instructions & Terms and Conditions</span>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-5 leading-relaxed">
                <li>
                  There are <strong>50 Multiple Choice Questions (MCQs)</strong> covering Chapters 1 to 4 of Class 10 Chemistry.
                </li>
                <li>
                  Each question carries <strong>1 mark</strong>. There is <strong>NO negative marking</strong> for wrong answers.
                </li>
                <li>
                  <strong>45-Second Timer per Question:</strong> You get strictly <strong>45 seconds</strong> for each question. If time runs out, the exam automatically moves to the next question.
                </li>
                <li>
                  Once you move to the next question, you cannot go back to previous questions.
                </li>
                <li>
                  Do not refresh or close the browser tab during the exam. Only one attempt per Roll Number is permitted.
                </li>
              </ul>

              <label className="flex items-start gap-2.5 pt-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-800">
                  I have carefully read and understood all instructions and Terms & Conditions, and I am ready to begin the test.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!agreed}
              className={`w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition ${
                agreed
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md cursor-pointer'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              <span>Start Chemistry Test</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // SCREEN 2: ACTIVE QUIZ (45s PER QUESTION)
  if (step === 'quiz') {
    const currentQ = QUESTIONS[currentIdx];
    const progressPercent = ((currentIdx + 1) / QUESTIONS.length) * 100;
    const isLowTime = timeLeft <= 10;

    return (
      <div className="min-h-screen bg-slate-100 flex flex-col">
        {/* Top Sticky Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                {currentQ.chapter}
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-800">
                Question {currentIdx + 1} of {QUESTIONS.length}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-700">{student.name}</p>
                <p className="text-[11px] text-slate-500">Roll: {student.rollNo}</p>
              </div>

              <div
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono font-bold text-sm border ${
                  isLowTime
                    ? 'bg-red-50 text-red-600 border-red-300 animate-pulse'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}s</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-1.5">
            <div
              className="bg-indigo-600 h-1.5 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </header>

        {/* Question Body */}
        <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:py-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-6">
              <span className="bg-indigo-600 text-white text-xs font-bold px-2.5 py-1 rounded-md shrink-0 mt-0.5">
                Q{currentQ.id}
              </span>
              <p className="text-base sm:text-lg font-semibold text-slate-800 leading-relaxed">
                {currentQ.question}
              </p>
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = answers[currentIdx] === idx;
                const optionLabel = ['A', 'B', 'C', 'D'][idx];

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition flex items-center gap-3.5 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-medium'
                        : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {optionLabel}
                    </span>
                    <span className="text-sm sm:text-base">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                No negative marking • Auto-advances at 0s
              </span>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm flex items-center gap-2 transition"
              >
                {currentIdx === QUESTIONS.length - 1 ? (
                  <>
                    <span>Submit Final Test</span>
                    <Send className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Save & Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // SCREEN 3: SUBMITTING SPINNER
  if (step === 'submitting') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <h2 className="text-lg font-bold text-slate-800">Submitting Your Responses...</h2>
        <p className="text-sm text-slate-500 mt-1">Calculating score and updating result sheet</p>
      </div>
    );
  }

  // SCREEN 4: INSTANT FINAL SCORE & ANSWER KEY REVIEW
  const percentage = ((score / QUESTIONS.length) * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Score Summary Card */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
          <div className="bg-indigo-700 text-white p-6 text-center">
            <Award className="w-12 h-12 mx-auto text-amber-300 mb-2" />
            <h1 className="text-2xl font-bold">Assessment Completed!</h1>
            <p className="text-indigo-200 text-sm mt-1">
              Sunder Kiran Public School, Khanpur • Class 10 Chemistry
            </p>
          </div>

          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="inline-block bg-indigo-50 border border-indigo-200 rounded-2xl px-8 py-4">
              <p className="text-xs uppercase tracking-wider font-semibold text-indigo-600">
                Your Final Score
              </p>
              <p className="text-4xl sm:text-5xl font-extrabold text-indigo-900 mt-1">
                {score} <span className="text-xl text-slate-400 font-semibold">/ {QUESTIONS.length}</span>
              </p>
              <p className="text-sm font-semibold text-emerald-600 mt-1">
                Percentage: {percentage}%
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block">Name</span>
                <strong className="text-slate-800">{student.name}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Roll No</span>
                <strong className="text-slate-800">{student.rollNo}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Class</span>
                <strong className="text-slate-800">{student.studentClass}</strong>
              </div>
            </div>

            {submitStatus && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 py-2 px-4 rounded-lg inline-block">
                ✓ {submitStatus}
              </p>
            )}
          </div>
        </div>

        {/* Detailed Answer Review */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">Answer Key & Solution Review</h3>
          </div>

          <div className="space-y-4">
            {QUESTIONS.map((q, idx) => {
              const userAns = answers[idx];
              const isCorrect = userAns === q.answer;
              const isUnattempted = userAns === undefined;

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-red-200 bg-red-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">
                      <span className="text-indigo-600 mr-1.5">Q{q.id}.</span>
                      {q.question}
                    </p>
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    )}
                  </div>

                  <div className="mt-2.5 text-xs space-y-1">
                    <p className={isCorrect ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
                      Your Answer:{' '}
                      {isUnattempted
                        ? 'Not Attempted (Time Expired)'
                        : `${['A', 'B', 'C', 'D'][userAns]}) ${q.options[userAns]}`}
                    </p>
                    {!isCorrect && (
                      <p className="text-emerald-800 font-semibold">
                        Correct Answer: {['A', 'B', 'C', 'D'][q.answer]}) {q.options[q.answer]}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
