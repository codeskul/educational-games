"use client";

import React, { useEffect, useState } from "react";
import { Plus, Star, X, Loader2, UserRound } from "lucide-react";
import type { AgeGroup } from "@/store/useGameStore";
import type { StudentProfile } from "@/types/student";
import { sfx } from "@/lib/soundEffects";

const AVATAR_CHOICES = ["🦁", "🐼", "🦊", "🐸", "🐯", "🐧", "🐻", "🐨", "🦄", "🚀"];
const GRADE_CHOICES: AgeGroup[] = ["KG", "Std 1", "Std 2", "Std 3", "Std 4", "Std 5"];

interface StudentPickerModalProps {
  isOpen: boolean;
  canClose: boolean;
  onClose: () => void;
  onSelect: (student: StudentProfile) => void;
}

export function StudentPickerModal({
  isOpen,
  canClose,
  onClose,
  onSelect,
}: StudentPickerModalProps) {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"pick" | "create">("pick");

  // New student form
  const [name, setName] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🦁");
  const [grade, setGrade] = useState<AgeGroup>("KG");
  const [saving, setSaving] = useState(false);

  const loadStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/students", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load students");
      const data = (await res.json()) as { students: StudentProfile[] };
      setStudents(data.students ?? []);
      if ((data.students ?? []).length === 0) {
        setMode("create");
      }
    } catch {
      setError("Could not connect to MongoDB. You can still play as a guest!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadStudents();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter at least 2 letters for the name.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, avatarEmoji, grade }),
      });
      const data = (await res.json()) as {
        student?: StudentProfile;
        error?: string;
      };
      if (!res.ok || !data.student) {
        throw new Error(data.error || "Could not create student");
      }
      sfx.unlock();
      sfx.playSuccess();
      setName("");
      onSelect(data.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save student.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
      <div className="animate-pop-in relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[2.25rem] bg-white p-6 sm:p-8 shadow-2xl border-4 border-sky-200">
        {canClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student picker"
            className="absolute top-4 right-4 flex items-center justify-center w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        )}

        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🎒</div>
          <h2 className="text-3xl font-black text-slate-900">
            Who&apos;s Playing Today?
          </h2>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            Pick your name to save your stars &amp; progress!
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="flex justify-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => {
              sfx.playPop();
              setMode("pick");
              setError(null);
            }}
            className={`rounded-full px-5 py-2.5 text-sm sm:text-base font-black border-2 transition-all cursor-pointer ${
              mode === "pick"
                ? "bg-sky-500 border-sky-300 text-white shadow"
                : "bg-slate-100 border-transparent text-slate-600 hover:bg-slate-200"
            }`}
          >
            Pick Name ({students.length})
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playPop();
              setMode("create");
              setError(null);
            }}
            className={`flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm sm:text-base font-black border-2 transition-all cursor-pointer ${
              mode === "create"
                ? "bg-emerald-500 border-emerald-300 text-white shadow"
                : "bg-slate-100 border-transparent text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Plus className="w-5 h-5" />
            <span>New Student</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-3 text-center text-sm font-bold text-rose-700">
            {error}
          </div>
        )}

        {mode === "pick" ? (
          loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-sky-600">
              <Loader2 className="w-10 h-10 animate-spin mb-2" />
              <span className="font-bold">Loading students...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-lg font-bold text-slate-600 mb-4">
                No students yet — add your first player!
              </p>
              <button
                type="button"
                onClick={() => setMode("create")}
                className="rounded-full bg-emerald-500 px-6 py-3 text-white font-black shadow-md hover:bg-emerald-600 cursor-pointer"
              >
                + Add Student
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {students.map((student) => (
                <button
                  key={student._id}
                  type="button"
                  onClick={() => {
                    sfx.unlock();
                    sfx.playPop();
                    onSelect(student);
                  }}
                  className="flex flex-col items-center gap-2 rounded-3xl bg-sky-50 hover:bg-amber-50 border-4 border-sky-100 hover:border-amber-300 p-4 shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <span className="text-5xl">{student.avatarEmoji}</span>
                  <span className="text-lg font-black text-slate-900 truncate max-w-full">
                    {student.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-sky-800 border border-sky-200">
                      {student.grade}
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-black text-amber-950">
                      <Star className="w-3.5 h-3.5 fill-white text-white" />
                      {student.totalStars}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )
        ) : (
          <form onSubmit={handleCreate} className="space-y-5">
            <div>
              <label className="block text-sm font-black text-slate-700 mb-2">
                Student Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aarav"
                maxLength={32}
                className="w-full rounded-2xl border-4 border-sky-200 focus:border-sky-400 px-5 py-3.5 text-xl font-black text-slate-900 outline-none"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-black text-slate-700 mb-2">
                Pick an Avatar
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_CHOICES.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      sfx.playPop();
                      setAvatarEmoji(emoji);
                    }}
                    className={`w-13 h-13 rounded-2xl text-3xl border-4 transition-all cursor-pointer ${
                      avatarEmoji === emoji
                        ? "bg-amber-100 border-amber-400 scale-110 shadow"
                        : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-black text-slate-700 mb-2">
                Grade (CBSE)
              </label>
              <div className="flex flex-wrap gap-2">
                {GRADE_CHOICES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      sfx.playPop();
                      setGrade(g);
                    }}
                    className={`rounded-full px-4 py-2 text-sm font-black border-2 transition-all cursor-pointer ${
                      grade === g
                        ? "bg-indigo-500 border-indigo-300 text-white shadow"
                        : "bg-slate-100 border-transparent text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 py-4 text-white font-black text-xl shadow-lg border-b-4 border-teal-700 active:translate-y-0.5 active:border-b-0 disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <UserRound className="w-6 h-6" />
                  <span>Start Playing!</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Guest fallback */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-extrabold text-slate-400 hover:text-slate-600 underline cursor-pointer"
          >
            Continue as guest (no saved progress)
          </button>
        </div>
      </div>
    </div>
  );
}
