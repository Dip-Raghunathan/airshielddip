import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  AlertCircle,
  ShieldAlert,
  ImagePlus,
  Trash2,
} from 'lucide-react';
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

interface PendingImage {
  name: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  base64Data: string;
  previewUrl: string;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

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
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [lastGrounding, setLastGrounding] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setErrorMsg('Please attach a JPEG, PNG, or WebP photo (e.g., outdoor haze or filter panel).');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrorMsg('Image exceeds 2 MB. Please select a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) return;
      const base64Data = dataUrl.slice(commaIdx + 1);
      setPendingImage({
        name: file.name,
        mimeType: file.type as PendingImage['mimeType'],
        base64Data,
        previewUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setErrorMsg(null);
    const attached = pendingImage;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: attached ? `[Photo attached: ${attached.name}]\n${trimmed}` : trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const priorHistory = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages([...messages, userMsg]);
    setInput('');
    setPendingImage(null);
    setSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: priorHistory,
          imageAttachment: attached
            ? { mimeType: attached.mimeType, base64Data: attached.base64Data }
            : undefined,
          station: {
            id: station.id,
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

      if (data.groundingMetadata) {
        const g = data.groundingMetadata;
        setLastGrounding(
          `Grounded in ${g.locationName} (AQI ${g.aqi}, ${g.pm25} µg/m³ PM2.5${
            g.usedMultimodalImage ? ', Multimodal photo' : ''
          })`
        );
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
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-drawer-title"
    >
      <button
        type="button"
        aria-label="Close assistant backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs cursor-default"
      />
      <div className="relative z-10 w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col">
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
            ref={closeBtnRef}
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
                <span className="font-semibold text-slate-900">{station.name}</span>—or attach a
                photo of outdoor haze or your filter panel for multimodal guidance. Every answer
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

          {lastGrounding && messages.length > 0 && !sending && (
            <div className="text-[11px] font-mono text-slate-500 px-1">
              {lastGrounding}
            </div>
          )}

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

          {pendingImage && (
            <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={pendingImage.previewUrl}
                  alt="Attached smog or filter preview"
                  className="w-8 h-8 rounded object-cover shrink-0 border border-slate-200"
                />
                <span className="truncate font-medium">{pendingImage.name}</span>
              </div>
              <button
                type="button"
                aria-label="Remove attached photo"
                onClick={() => setPendingImage(null)}
                className="min-h-[32px] min-w-[32px] flex items-center justify-center text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImagePick}
              aria-label="Attach haze or filter photo"
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach haze or filter photo for multimodal check"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
            </button>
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
