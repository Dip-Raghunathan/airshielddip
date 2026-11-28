import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';
import {
  ChatMessage,
  FamilyProfile,
  ImpactResults,
  MonitoringStation,
} from '../types/aeroshield';
import { TranslationBundle } from '../data/i18n';

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  station: MonitoringStation;
  profile: FamilyProfile;
  impactResults: ImpactResults;
  t: TranslationBundle;
}

export const AssistantDrawer: React.FC<AssistantDrawerProps> = ({
  open,
  onClose,
  station,
  profile,
  impactResults,
  t,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          station: {
            name: station.name,
            city: station.city,
            region: station.region,
            aqi: station.aqi,
            pm25: station.pm25,
            pm10: station.pm10,
            tempC: station.tempC,
            windKmh: station.windKmh,
            humidityPct: station.humidityPct,
            inversionActive: station.inversionActive,
            mixingLayerM: station.mixingLayerM,
            solarWindowStart: station.solarWindowStart,
            solarWindowEnd: station.solarWindowEnd,
            grapLevel: station.grapLevel,
          },
          familyProfile: profile,
          impactResults: {
            pm25AvoidedUg: impactResults.pm25AvoidedUg,
            readinessScore: impactResults.readinessScore,
          },
          language: t.code,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to get guidance right now.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Network error reaching AeroShield Assistant.'
      );
    } finally {
      setSending(false);
    }
  };

  const contextTags: string[] = [
    `${station.name} · AQI ${station.aqi}`,
    `${profile.familySize} members`,
  ];
  if (profile.hasInfants) contextTags.push('Infants');
  if (profile.hasSeniors) contextTags.push('Seniors');
  if (profile.conditions.length > 0) contextTags.push(profile.conditions.join(', '));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-drawer-title"
    >
      <div className="w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-teal-700" aria-hidden="true" />
            </div>
            <div>
              <h2 id="assistant-drawer-title" className="text-base font-display font-bold text-slate-900">
                {t.assistant.title}
              </h2>
              <p className="text-xs text-slate-500">{t.assistant.subtitle}</p>
              <div className="mt-1.5 text-[11px] font-mono text-teal-800">
                {contextTags.join(' · ')}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Messages Area */}
        <div ref={scrollRef} aria-live="polite" className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F8FAFB]">
          {messages.length === 0 && (
            <div className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 leading-relaxed">
                Ask anything about navigating today’s air quality in{' '}
                <span className="font-semibold text-slate-900">{station.name}</span>. Every answer
                factors in your household profile and current thermal inversion height ({station.mixingLayerM}m).
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500">Suggested questions</div>
                {t.assistant.quickPrompts.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendMessage(promptText)}
                    className="w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-teal-400 hover:bg-teal-50/30 text-xs sm:text-sm text-slate-800 transition-colors cursor-pointer"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-teal-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-800'
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[10px] font-mono text-slate-400 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {sending && (
            <div className="flex items-start">
              <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500">
                Checking {station.name} inversion data & tailoring guidance...
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Clinical Disclaimer & Input Composer */}
        <div className="p-4 border-t border-slate-200 bg-white space-y-3">
          <div className="flex items-start gap-2 text-[11px] text-slate-500 leading-snug">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.assistant.disclaimer}</span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.placeholder}
              aria-label="Ask AeroShield assistant"
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{t.assistant.send}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
