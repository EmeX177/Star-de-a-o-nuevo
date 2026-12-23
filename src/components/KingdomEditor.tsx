import { useState } from 'react';
import { Calendar, Check, Loader2, RotateCcw, Trash2 } from 'lucide-react';
import type {
  BackdropStyle,
  KingConfig,
  KingId,
  MagicElement,
  MagicElementType,
} from '../types';
import { BLUEPRINT_LIMITS } from '../types';
import {
  ACCESSORY_STYLES,
  BACKDROP_OPTIONS,
  CROWN_STYLES,
  EXPRESSION_STYLES,
  generateSafeId,
  HAIR_STYLES,
  KING_META,
  MAGIC_ELEMENT_CATALOG,
  ROBE_STYLES,
  ROYAL_COLOR_PALETTES,
} from '../data/presets';
import { AbetoKingsStage } from './AbetoKingsStage';
import { MagicElementIcon } from './MagicElementsSvg';

export interface KingdomDraft {
  title: string;
  ownerName: string;
  backdrop: BackdropStyle;
  melchor: KingConfig;
  gaspar: KingConfig;
  baltasar: KingConfig;
  elements: MagicElement[];
  openDateIso: string; // YYYY-MM-DDTHH:mm
}

interface KingdomEditorProps {
  draft: KingdomDraft;
  isEditingExisting: boolean;
  submitting: boolean;
  error?: string;
  onChange: (next: KingdomDraft) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function KingdomEditor({
  draft,
  isEditingExisting,
  submitting,
  error,
  onChange,
  onSubmit,
  onCancel,
}: KingdomEditorProps) {
  const [tab, setTab] = useState<'kings' | 'scene' | 'elements'>('kings');
  const [selectedKing, setSelectedKing] = useState<KingId>('melchor');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const kingConfig = draft[selectedKing];
  const selectedElement = draft.elements.find((e) => e.id === selectedElementId) || null;

  const updateKing = (patch: Partial<KingConfig>) => {
    onChange({
      ...draft,
      [selectedKing]: { ...kingConfig, ...patch },
    });
  };

  const addElement = (type: MagicElementType) => {
    if (draft.elements.length >= BLUEPRINT_LIMITS.ELEMENTS_MAX) return;
    const meta = MAGIC_ELEMENT_CATALOG.find((m) => m.type === type);
    const id = generateSafeId('el');
    const el: MagicElement = {
      id,
      type,
      x: 20 + Math.round(Math.random() * 60),
      y: type === 'camel' || type === 'chest' || type === 'gold_sack' ? 58 : 16 + Math.round(Math.random() * 20),
      scale: meta?.defaultScale ?? 1,
      rotation: 0,
    };
    onChange({ ...draft, elements: [...draft.elements, el] });
    setSelectedElementId(id);
  };

  const updateElement = (id: string, patch: Partial<MagicElement>) => {
    onChange({
      ...draft,
      elements: draft.elements.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const removeElement = (id: string) => {
    onChange({
      ...draft,
      elements: draft.elements.filter((e) => e.id !== id),
    });
    if (selectedElementId === id) setSelectedElementId(null);
  };

  return (
    <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 animate-enter">
      {/* Top action bar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7E1A0]">
            {isEditingExisting ? 'Editar mis Reyes Magos' : 'Crea tus propios Reyes Magos'}
          </h1>
          <p className="text-xs text-[#B6BAD6] mt-0.5">
            Pulsa directamente sobre Melchor, Gaspar o Baltasar para personalizarlos · Arrastra los adornos
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#D8DCF0] hover:bg-white/5 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E8C164] px-5 py-2.5 text-xs font-semibold text-[#070A18] hover:bg-[#F7E1A0] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shadow-[0_0_24px_rgba(232,193,100,0.28)]"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {isEditingExisting ? 'Guardar cambios' : 'GUARDAR Y OBTENER MI CÓDIGO'}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Live joint Three Kings stage */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <AbetoKingsStage
            backdrop={draft.backdrop}
            melchor={draft.melchor}
            gaspar={draft.gaspar}
            baltasar={draft.baltasar}
            elements={draft.elements}
            interactiveEditor
            selectedKing={tab === 'kings' ? selectedKing : null}
            selectedElementId={tab === 'elements' ? selectedElementId : null}
            onSelectKing={(k) => {
              setSelectedKing(k);
              setTab('kings');
            }}
            onSelectElement={(id) => {
              setSelectedElementId(id);
              setTab('elements');
            }}
            onMoveElement={(id, x, y) => updateElement(id, { x, y })}
          />

          {/* Quick backdrop switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#B6BAD6] mr-1">Escenario:</span>
            {BACKDROP_OPTIONS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => onChange({ ...draft, backdrop: bg.id })}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  draft.backdrop === bg.id
                    ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F7E1A0]'
                    : 'border-white/10 bg-[#0D1126]/70 text-[#B6BAD6] hover:text-[#F8F4EA]'
                }`}
              >
                {bg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Customization Panel */}
        <aside className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-[#E8C164]/25 bg-[#0D1126]/92 backdrop-blur-md overflow-hidden">
          <div className="grid grid-cols-3 border-b border-white/10 bg-[#070A18]/70">
            {[
              { id: 'kings' as const, label: 'Reyes' },
              { id: 'elements' as const, label: `Adornos (${draft.elements.length})` },
              { id: 'scene' as const, label: 'Detalles' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-3 text-xs font-semibold transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'text-[#F7E1A0] border-b-2 border-[#E8C164] bg-[#E8C164]/8'
                    : 'text-[#B6BAD6] hover:text-[#F8F4EA]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-5 max-h-[580px] overflow-y-auto space-y-5">
            {tab === 'scene' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="ed-title" className="block text-xs font-semibold text-[#F7E1A0]">
                    Nombre de tus Reyes Magos
                  </label>
                  <input
                    id="ed-title"
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.TITLE_MAX}
                    value={draft.title}
                    onChange={(e) => onChange({ ...draft, title: e.target.value })}
                    placeholder="Ej. Los Reyes de Martina"
                    className="w-full rounded-xl border border-white/15 bg-[#070A18]/85 px-3.5 py-2.5 text-sm text-[#F8F4EA] placeholder:text-[#7F84A8] focus:border-[#E8C164]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ed-owner" className="block text-xs font-semibold text-[#F7E1A0]">
                    Tu nombre <span className="text-[#9EA3C4] font-normal">(opcional)</span>
                  </label>
                  <input
                    id="ed-owner"
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.OWNER_NAME_MAX}
                    value={draft.ownerName}
                    onChange={(e) => onChange({ ...draft, ownerName: e.target.value })}
                    placeholder="Ej. Martina"
                    className="w-full rounded-xl border border-white/15 bg-[#070A18]/85 px-3.5 py-2.5 text-sm text-[#F8F4EA] placeholder:text-[#7F84A8] focus:border-[#E8C164]"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  <label htmlFor="ed-date" className="flex items-center gap-1.5 text-xs font-semibold text-[#F7E1A0]">
                    <Calendar className="h-3.5 w-3.5" />
                    Fecha de apertura de los regalos
                  </label>
                  <input
                    id="ed-date"
                    type="datetime-local"
                    value={draft.openDateIso}
                    onChange={(e) => onChange({ ...draft, openDateIso: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#070A18]/85 px-3.5 py-2.5 text-sm text-[#F8F4EA] focus:border-[#E8C164]"
                  />
                  <p className="text-[11px] text-[#9EA3C4] leading-relaxed">
                    Hasta ese momento, todos los regalos permanecerán cerrados y sus dedicatorias serán secretas incluso para ti.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        const pad = (n: number) => String(n).padStart(2, '0');
                        onChange({
                          ...draft,
                          openDateIso: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`,
                        });
                      }}
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#D8DCF0] hover:border-[#E8C164]/50 cursor-pointer"
                    >
                      Abrir hoy (probar ahora)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        const yr = now.getMonth() === 0 && now.getDate() < 6 ? now.getFullYear() : now.getFullYear() + 1;
                        onChange({ ...draft, openDateIso: `${yr}-01-06T00:00` });
                      }}
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#D8DCF0] hover:border-[#E8C164]/50 cursor-pointer"
                    >
                      Día de Reyes (6 de enero)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'kings' && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {(['melchor', 'gaspar', 'baltasar'] as KingId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedKing(id)}
                      className={`rounded-xl border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                        selectedKing === id
                          ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F7E1A0]'
                          : 'border-white/10 bg-[#070A18]/55 text-[#B6BAD6]'
                      }`}
                    >
                      <div className="font-display text-lg font-semibold leading-none">
                        {KING_META[id].name}
                      </div>
                      <div className="text-[10px] opacity-80 mt-1">{KING_META[id].gift}</div>
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F7E1A0]">Colores reales</h3>
                  <div className="grid grid-cols-4 gap-2">
                    {ROYAL_COLOR_PALETTES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateKing({ primaryColor: p.primary, accentColor: p.accent })}
                        className={`rounded-lg border p-1.5 flex flex-col items-center gap-1 cursor-pointer ${
                          kingConfig.primaryColor === p.primary
                            ? 'border-[#E8C164] bg-[#E8C164]/12'
                            : 'border-white/10 bg-[#070A18]/45'
                        }`}
                      >
                        <span
                          className="h-6 w-full rounded border"
                          style={{ backgroundColor: p.primary, borderColor: p.accent }}
                        />
                        <span className="text-[10px] text-[#B6BAD6]">{p.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F7E1A0]">Corona o turbante</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CROWN_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateKing({ crownStyle: opt.id })}
                        className={`rounded-lg border px-2.5 py-2 text-xs text-left cursor-pointer ${
                          kingConfig.crownStyle === opt.id
                            ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                            : 'border-white/10 bg-[#070A18]/45 text-[#B6BAD6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F7E1A0]">Vestimenta</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ROBE_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateKing({ robeStyle: opt.id })}
                        className={`rounded-lg border px-2.5 py-2 text-xs text-left cursor-pointer ${
                          kingConfig.robeStyle === opt.id
                            ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                            : 'border-white/10 bg-[#070A18]/45 text-[#B6BAD6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F7E1A0]">Barba y pelo</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {HAIR_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateKing({ hairStyle: opt.id })}
                        className={`rounded-lg border px-2.5 py-2 text-xs text-left cursor-pointer ${
                          kingConfig.hairStyle === opt.id
                            ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                            : 'border-white/10 bg-[#070A18]/45 text-[#B6BAD6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F7E1A0]">Accesorio</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ACCESSORY_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateKing({ accessory: opt.id })}
                        className={`rounded-lg border px-2.5 py-2 text-xs text-left cursor-pointer ${
                          kingConfig.accessory === opt.id
                            ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                            : 'border-white/10 bg-[#070A18]/45 text-[#B6BAD6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F7E1A0]">Expresión</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {EXPRESSION_STYLES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateKing({ expression: opt.id })}
                        className={`rounded-lg border px-3 py-1.5 text-xs cursor-pointer ${
                          kingConfig.expression === opt.id
                            ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                            : 'border-white/10 bg-[#070A18]/45 text-[#B6BAD6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === 'elements' && (
              <div className="space-y-4">
                <p className="text-xs text-[#B6BAD6]">
                  Toca para añadir elementos mágicos y arrástralos sobre la escena.
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {MAGIC_ELEMENT_CATALOG.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addElement(item.type)}
                      className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-[#070A18]/55 p-2.5 hover:border-[#E8C164]/50 cursor-pointer"
                    >
                      <MagicElementIcon type={item.type} className="w-8 h-8" />
                      <span className="text-[10px] text-[#D8DCF0]">{item.label}</span>
                    </button>
                  ))}
                </div>

                {selectedElement && (
                  <div className="rounded-xl border border-[#E8C164]/30 bg-[#070A18]/65 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F7E1A0]">Ajustar adorno</span>
                      <button
                        type="button"
                        onClick={() => removeElement(selectedElement.id)}
                        className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Quitar
                      </button>
                    </div>
                    <label className="block space-y-1 text-[11px] text-[#B6BAD6]">
                      <span>Tamaño ({Math.round(selectedElement.scale * 100)}%)</span>
                      <input
                        type="range"
                        min={0.6}
                        max={1.8}
                        step={0.05}
                        value={selectedElement.scale}
                        onChange={(e) => updateElement(selectedElement.id, { scale: Number(e.target.value) })}
                        className="w-full accent-[#E8C164]"
                      />
                    </label>
                    <label className="block space-y-1 text-[11px] text-[#B6BAD6]">
                      <span>Rotación ({selectedElement.rotation}°)</span>
                      <input
                        type="range"
                        min={-25}
                        max={25}
                        step={1}
                        value={selectedElement.rotation}
                        onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) })}
                        className="w-full accent-[#E8C164]"
                      />
                    </label>
                  </div>
                )}

                {draft.elements.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...draft, elements: [] });
                      setSelectedElementId(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#9EA3C4] hover:text-[#F8F4EA] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Limpiar adornos
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
