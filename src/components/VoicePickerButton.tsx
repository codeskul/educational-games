"use client";

import React, { useEffect, useState } from "react";
import { SlidersHorizontal, Volume2, X, Check } from "lucide-react";
import {
  getRankedEnglishVoices,
  speakText,
} from "@/components/game-shell/VoicePrompt";
import {
  loadPreferredVoiceLocal,
  useGameStore,
} from "@/store/useGameStore";
import { sfx } from "@/lib/soundEffects";

export function VoicePickerButton() {
  const [open, setOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const preferredVoiceURI = useGameStore((s) => s.preferredVoiceURI);
  const setPreferredVoiceURI = useGameStore((s) => s.setPreferredVoiceURI);

  useEffect(() => {
    const saved = loadPreferredVoiceLocal();
    if (saved) setPreferredVoiceURI(saved);
  }, [setPreferredVoiceURI]);

  useEffect(() => {
    if (!open) return;
    const refresh = () => setVoices(getRankedEnglishVoices().slice(0, 14));
    refresh();
    window.speechSynthesis?.addEventListener?.("voiceschanged", refresh);
    return () => {
      window.speechSynthesis?.removeEventListener?.("voiceschanged", refresh);
    };
  }, [open]);

  const handleChoose = (voice: SpeechSynthesisVoice) => {
    sfx.unlock();
    setPreferredVoiceURI(voice.voiceURI);
    speakText("Hi! I am your WonderPlay friend. Let's learn and play!", false, voice.voiceURI);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          sfx.unlock();
          sfx.playPop();
          setOpen(true);
        }}
        aria-label="Choose narrator voice"
        className="flex items-center gap-1.5 rounded-full bg-white hover:bg-sky-50 px-4 py-3 text-slate-800 font-extrabold shadow-md border-2 border-sky-200 active:scale-95 transition-all cursor-pointer"
      >
        <SlidersHorizontal className="w-5 h-5 text-sky-600" />
        <span className="hidden md:inline">Voice</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="animate-pop-in relative w-full max-w-lg max-h-[82dvh] flex flex-col rounded-[2rem] bg-white p-6 shadow-2xl border-4 border-sky-200">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close voice picker"
              className="absolute top-4 right-4 flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-900 mb-1">
              Choose Free Voice
            </h2>
            <p className="text-sm font-bold text-slate-500 mb-4">
              Tap a voice to preview it. Tip: Microsoft Edge includes free
              natural Indian English voices!
            </p>

            <div className="overflow-y-auto space-y-2 pr-1">
              {voices.length === 0 ? (
                <p className="py-8 text-center font-bold text-slate-500">
                  No English voices found on this browser.
                </p>
              ) : (
                voices.map((voice, idx) => {
                  const selected =
                    preferredVoiceURI === voice.voiceURI ||
                    (!preferredVoiceURI && idx === 0);
                  const isIndian = voice.lang.toLowerCase() === "en-in";
                  const isNatural = /natural|neural|online/i.test(voice.name);

                  return (
                    <button
                      key={voice.voiceURI}
                      type="button"
                      onClick={() => handleChoose(voice)}
                      className={`flex items-center justify-between w-full rounded-2xl px-4 py-3 text-left border-2 transition-all cursor-pointer ${
                        selected
                          ? "bg-sky-50 border-sky-400 text-sky-950"
                          : "bg-slate-50 border-transparent hover:bg-slate-100 text-slate-800"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-black text-sm sm:text-base truncate">
                          {voice.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-xs font-bold text-slate-500">
                            {voice.lang}
                          </span>
                          {isIndian && (
                            <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-[10px] font-black">
                              India
                            </span>
                          )}
                          {isNatural && (
                            <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-black">
                              Natural
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Volume2 className="w-5 h-5 text-sky-500" />
                        {selected && <Check className="w-5 h-5 text-emerald-600 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
