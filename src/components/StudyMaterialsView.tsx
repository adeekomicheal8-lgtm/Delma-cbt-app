import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, Layers, RefreshCw, Sigma, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FLASHCARDS, STUDY_NOTES } from '../data/studyMaterials';
import { SubjectIcon } from './SubjectIcon';

type StudyTab = 'notes' | 'formulas' | 'definitions' | 'flashcards' | 'quiz';

export const StudyMaterialsView: React.FC = () => {
  const { subjects, selectedSubjectId, recordFlashcardStudied } = useApp();
  const [subjectId, setSubjectId] = useState<string>(selectedSubjectId || 'mathematics');
  const [activeTab, setActiveTab] = useState<StudyTab>('notes');

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Mini quiz state
  const [miniAnswers, setMiniAnswers] = useState<Record<string, number>>({});
  const [diagramErr, setDiagramErr] = useState(false);

  const currentSubject = subjects.find((s) => s.id === subjectId) || subjects[0];
  const note = useMemo(
    () => STUDY_NOTES.find((n) => n.subjectId === subjectId) || STUDY_NOTES[0],
    [subjectId]
  );

  const subjectFlashcards = useMemo(() => {
    const matched = FLASHCARDS.filter((f) => f.subjectId === subjectId);
    return matched.length > 0 ? matched : FLASHCARDS;
  }, [subjectId]);

  const currentCard = subjectFlashcards[Math.min(cardIndex, subjectFlashcards.length - 1)];

  const handleFlip = () => setFlipped((v) => !v);

  const handleCardAction = (known: boolean) => {
    if (currentCard) {
      recordFlashcardStudied();
      if (known && !masteredIds.includes(currentCard.id)) {
        setMasteredIds((prev) => [...prev, currentCard.id]);
      }
    }
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % subjectFlashcards.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Study Materials & Revision Hub
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Read topic notes, review essential formulas and definitions, flip flashcards, and test yourself with topic mini-quizzes.
          </p>
        </div>

        <select
          value={subjectId}
          onChange={(e) => {
            setSubjectId(e.target.value);
            setCardIndex(0);
            setFlipped(false);
            setMiniAnswers({});
            setDiagramErr(false);
          }}
          className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Subject Banner + Navigation Tabs */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: currentSubject.color }}
          >
            <SubjectIcon iconName={currentSubject.iconName} className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              {currentSubject.name} · {note.topic}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentSubject.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1324] border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'notes', label: 'Notes & Summary', icon: BookOpen },
              { id: 'formulas', label: 'Formulas', icon: Sigma },
              { id: 'definitions', label: 'Definitions', icon: HelpCircle },
              { id: 'flashcards', label: 'Flashcards', icon: Layers },
              { id: 'quiz', label: 'Topic Quiz', icon: CheckCircle2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#162340] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                Topic Summary
              </h3>
              <p className="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {note.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-display font-bold text-slate-900 dark:text-white mb-3">
                Core Exam Concepts
              </h4>
              <ul className="space-y-2.5">
                {note.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {note.diagramUrl && !diagramErr && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-sm font-display font-bold text-slate-900 dark:text-white mb-3">
                  Reference Concept Plate
                </h4>
                <img
                  src={note.diagramUrl}
                  alt={`${currentSubject.name} reference diagram`}
                  referrerPolicy="no-referrer"
                  onError={() => setDiagramErr(true)}
                  className="w-full max-h-72 object-cover rounded-xl border border-slate-200 dark:border-slate-700"
                />
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4 h-fit">
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Revision Checklist
            </h3>
            <div className="space-y-3">
              {note.revisionChecklist.map((item, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1324] border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <span className="font-mono font-bold text-blue-700 dark:text-blue-400 mr-2">0{i + 1}.</span>
                  {item}
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {note.formulas.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-3"
            >
              <div className="text-sm font-display font-bold text-slate-900 dark:text-white">{f.title}</div>
              <div className="p-4 rounded-xl bg-slate-900 dark:bg-[#09111E] text-blue-300 font-mono text-sm sm:text-base overflow-x-auto">
                {f.expression}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{f.variables}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'definitions' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] divide-y divide-slate-100 dark:divide-slate-800">
          {note.definitions.map((d, i) => (
            <div key={i} className="p-5 sm:p-6">
              <div className="text-base font-display font-bold text-slate-900 dark:text-white">{d.term}</div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{d.meaning}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'flashcards' && currentCard && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>
              Card {cardIndex + 1} of {subjectFlashcards.length} · {currentCard.topic}
            </span>
            <span>Mastered: {masteredIds.length}</span>
          </div>

          <button
            type="button"
            onClick={handleFlip}
            className="w-full min-h-[240px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C33] p-8 flex flex-col items-center justify-center text-center shadow-sm hover:border-blue-500 transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-3">
              {flipped ? 'Answer / Definition' : 'Prompt (Click to Flip)'}
            </div>
            <div className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-white leading-relaxed max-w-lg">
              {flipped ? currentCard.back : currentCard.front}
            </div>
          </button>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleFlip}
              className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Flip Card</span>
            </button>
            <button
              type="button"
              onClick={() => handleCardAction(false)}
              className="px-4 py-2.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-sm font-medium cursor-pointer"
            >
              Review Again
            </button>
            <button
              type="button"
              onClick={() => handleCardAction(true)}
              className="px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              Know It (+5 XP)
            </button>
          </div>
        </div>
      )}

      {activeTab === 'quiz' && (
        <div className="max-w-3xl space-y-4">
          {note.miniQuiz.map((mq, qIdx) => {
            const key = `${note.id}-${qIdx}`;
            const chosen = miniAnswers[key];
            const revealed = chosen !== undefined;
            return (
              <div
                key={key}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C33] p-6 space-y-4"
              >
                <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  {qIdx + 1}. {mq.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {mq.options.map((opt, optIdx) => {
                    const isRight = optIdx === mq.correctIndex;
                    const isPicked = chosen === optIdx;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1324] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
                    if (revealed) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                      else if (isPicked) cls = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={revealed}
                        onClick={() => setMiniAnswers((prev) => ({ ...prev, [key]: optIdx }))}
                        className={`p-3 rounded-xl border text-left text-sm flex items-center justify-between gap-2 ${
                          !revealed ? 'cursor-pointer' : 'cursor-default'
                        } ${cls}`}
                      >
                        <span>{opt}</span>
                        {revealed && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {revealed && isPicked && !isRight && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {revealed && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-blue-50/60 dark:bg-blue-950/25 p-3 rounded-lg">
                    {mq.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
