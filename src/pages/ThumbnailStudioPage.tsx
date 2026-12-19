import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  Save,
  Upload,
} from 'lucide-react';
import { Language, ProjectCategory, ThumbnailConcept } from '../types';
import { TranslationStrings } from '../lib/i18n';
import {
  ApiError,
  generateThumbnailConcepts,
  generateThumbnailImage,
} from '../lib/api';
import {
  CopyButton,
  ErrorNotice,
  PrivacyNotice,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

const STUDIO_BACKDROPS = [
  {
    id: 'cinematic',
    label: 'Night Skyline',
    url: '/src/assets/images/thumb_preset_cinematic_1797659489963.jpg',
  },
  {
    id: 'tech',
    label: 'Creator Desk',
    url: '/src/assets/images/thumb_preset_tech_1797659488180.jpg',
  },
  {
    id: 'lifestyle',
    label: 'Studio Light',
    url: '/src/assets/images/thumb_preset_lifestyle_1797659489628.jpg',
  },
];

const FORMAT_PRESETS = [
  { id: 'youtube_16_9', label: 'YouTube Thumbnail', ratio: '16:9', w: 1280, h: 720 },
  { id: 'reel_9_16', label: 'Instagram Reel Cover', ratio: '9:16', w: 720, h: 1280 },
  { id: 'ig_portrait', label: 'Instagram Portrait', ratio: '3:4', w: 864, h: 1152 },
  { id: 'square_1_1', label: 'Square Post', ratio: '1:1', w: 1080, h: 1080 },
];

export function ThumbnailStudioPage({
  language,
  t,
  onSaveProject,
  onTrackUsage,
}: {
  language: Language;
  t: TranslationStrings;
  onSaveProject: (payload: {
    title: string;
    category: ProjectCategory;
    platform: 'YouTube' | 'Instagram' | 'Both';
    summary: string;
    content: string;
    language: Language;
  }) => void;
  onTrackUsage: (type: 'concepts' | 'image', label: string) => void;
}) {
  const [presetId, setPresetId] = useState('youtube_16_9');
  const [bgUrl, setBgUrl] = useState(STUDIO_BACKDROPS[0].url);
  const [uploadedRef, setUploadedRef] = useState<{ base64: string; mime: string } | null>(null);
  const [headline, setHeadline] = useState('STOP EDITING SLOW');
  const [subtext, setSubtext] = useState('5 workflows that save hours');
  const [textPosY, setTextPosY] = useState<'top' | 'center' | 'bottom'>('center');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('left');
  const [fontSize, setFontSize] = useState(74);
  const [headlineColor, setHeadlineColor] = useState('#FFFFFF');
  const [accentColor, setAccentColor] = useState('#A78BFA');
  const [overlayDarkness, setOverlayDarkness] = useState(52);

  const [topic, setTopic] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [concepts, setConcepts] = useState<ThumbnailConcept[]>([]);
  const [loadingConcepts, setLoadingConcepts] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const activePreset = FORMAT_PRESETS.find((p) => p.id === presetId) || FORMAT_PRESETS[0];

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = activePreset.w;
    canvas.height = activePreset.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Base deep navy backdrop
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#090E1C');
    grad.addColorStop(1, '#1A1336');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw image with cover fit
    const img = loadedImageRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (canvas.width - drawW) / 2;
      const dy = (canvas.height - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    }

    // Readability scrim gradient
    const alpha = Math.min(0.88, Math.max(0, overlayDarkness / 100));
    const scrim = ctx.createLinearGradient(
      textAlign === 'right' ? canvas.width : 0,
      0,
      textAlign === 'right' ? 0 : canvas.width,
      0
    );
    scrim.addColorStop(0, `rgba(5, 7, 13, ${Math.min(0.92, alpha + 0.22)})`);
    scrim.addColorStop(0.65, `rgba(5, 7, 13, ${alpha * 0.72})`);
    scrim.addColorStop(1, `rgba(5, 7, 13, ${alpha * 0.2})`);
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw headline & subtext
    const padX = Math.round(canvas.width * 0.08);
    const maxTextWidth = Math.round(canvas.width * 0.76);
    const x =
      textAlign === 'left'
        ? padX
        : textAlign === 'right'
        ? canvas.width - padX
        : canvas.width / 2;

    const scaleFactor = activePreset.w / 1280;
    const hSize = Math.round(fontSize * Math.max(0.75, scaleFactor * 1.15));
    const sSize = Math.round(hSize * 0.36);

    ctx.textAlign = textAlign;
    ctx.textBaseline = 'top';
    ctx.font = `800 ${hSize}px "Plus Jakarta Sans", "Noto Sans Devanagari", "Noto Sans Gujarati", sans-serif`;

    // Wrap headline text
    const words = headline.trim().split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxTextWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineHeight = Math.round(hSize * 1.08);
    const blockHeight = lines.length * lineHeight + (subtext.trim() ? sSize + 24 : 0);

    let startY = Math.round(canvas.height * 0.14);
    if (textPosY === 'center') {
      startY = Math.round((canvas.height - blockHeight) / 2);
    } else if (textPosY === 'bottom') {
      startY = Math.round(canvas.height - blockHeight - canvas.height * 0.12);
    }

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;

    lines.forEach((line, idx) => {
      ctx.fillStyle = idx === lines.length - 1 && lines.length > 1 ? accentColor : headlineColor;
      ctx.fillText(line, x, startY + idx * lineHeight);
    });

    if (subtext.trim()) {
      ctx.font = `600 ${sSize}px "DM Sans", "Noto Sans Devanagari", "Noto Sans Gujarati", sans-serif`;
      ctx.fillStyle = '#E2E8F0';
      ctx.shadowBlur = 12;
      ctx.fillText(subtext.trim(), x, startY + lines.length * lineHeight + 18, maxTextWidth);
    }
    ctx.restore();
  }, [
    activePreset.h,
    activePreset.w,
    accentColor,
    fontSize,
    headline,
    headlineColor,
    overlayDarkness,
    subtext,
    textAlign,
    textPosY,
  ]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      drawCanvas();
    };
    img.onerror = () => {
      loadedImageRef.current = null;
      drawCanvas();
    };
    img.src = bgUrl;
  }, [bgUrl, drawCanvas]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleUploadImage = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setBgUrl(dataUrl);
      const comma = dataUrl.indexOf(',');
      if (comma > -1) {
        setUploadedRef({
          base64: dataUrl.slice(comma + 1),
          mime: file.type || 'image/jpeg',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateConcepts = async () => {
    if (!topic.trim()) {
      setError('Describe your video or Reel topic to generate concepts.');
      return;
    }
    setLoadingConcepts(true);
    setError('');
    setSetupMsg('');
    try {
      const data = await generateThumbnailConcepts({
        topic: topic.trim(),
        preset: activePreset.label,
        language,
        tone: 'bold, high-contrast, modern creator style',
      });
      setConcepts(data.concepts);
      onTrackUsage('concepts', topic.trim());
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Could not generate concepts.');
      }
    } finally {
      setLoadingConcepts(false);
    }
  };

  const handleGenerateImage = async () => {
    const promptToUse = (imagePrompt || topic).trim();
    if (!promptToUse) {
      setError('Enter a visual description or generate a concept first.');
      return;
    }
    setLoadingImage(true);
    setError('');
    setSetupMsg('');
    try {
      const data = await generateThumbnailImage({
        prompt: promptToUse,
        aspectRatio: activePreset.ratio,
        referenceImageBase64: uploadedRef?.base64,
        referenceMime: uploadedRef?.mime,
      });
      setBgUrl(data.imageUrl);
      onTrackUsage('image', promptToUse.slice(0, 48));
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Image generation failed.');
      }
    } finally {
      setLoadingImage(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `creatorx-${presetId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };

  const handleSave = () => {
    onSaveProject({
      title: `Thumbnail: ${headline || topic || 'Untitled'}`,
      category: 'Thumbnail',
      platform: presetId.includes('youtube') ? 'YouTube' : 'Instagram',
      summary: `${activePreset.label} (${activePreset.ratio}) — ${subtext}`,
      content: `Headline: ${headline}\nSubtext: ${subtext}\nPrompt: ${imagePrompt || topic}`,
      language,
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['thumbnail-studio']}
        subtitle={t.toolDescriptions['thumbnail-studio']}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {savedFlag ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savedFlag ? t.common.saved : t.common.saveToProjects}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PNG</span>
            </button>
          </div>
        }
      />

      <PrivacyNotice t={t} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="xl:col-span-5 space-y-5">
          {/* Format Presets */}
          <div className="p-5 rounded-2xl glass-panel space-y-4">
            <h2 className="text-xs font-semibold text-slate-200">Preset & Backdrop</h2>
            <div className="grid grid-cols-2 gap-2">
              {FORMAT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    presetId === p.id
                      ? 'border-violet-500/70 bg-violet-600/15 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <p className="font-medium truncate">{p.label}</p>
                  <p className="text-[11px] font-mono text-slate-500">{p.ratio}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {STUDIO_BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBgUrl(b.url);
                    setUploadedRef(null);
                  }}
                  className={`relative aspect-video rounded-lg overflow-hidden border cursor-pointer ${
                    bgUrl === b.url ? 'border-violet-400' : 'border-slate-800'
                  }`}
                  title={b.label}
                >
                  <img
                    src={b.url}
                    alt={b.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="aspect-video rounded-lg border border-dashed border-slate-700 hover:border-violet-400 bg-slate-950/60 flex flex-col items-center justify-center text-[10px] text-slate-400 hover:text-white cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 mb-0.5" />
                <span>Upload</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleUploadImage(e.target.files?.[0] || null)}
                className="hidden"
              />
            </div>
          </div>

          {/* Text & Overlay Controls */}
          <div className="p-5 rounded-2xl glass-panel space-y-4">
            <h2 className="text-xs font-semibold text-slate-200">Text & Layout</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Subtext</label>
                <input
                  type="text"
                  value={subtext}
                  onChange={(e) => setSubtext(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Vertical position</label>
                  <div className="grid grid-cols-3 p-0.5 rounded-lg bg-slate-950 border border-slate-800">
                    {(['top', 'center', 'bottom'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setTextPosY(pos)}
                        className={`py-1.5 text-[11px] rounded-md capitalize cursor-pointer ${
                          textPosY === pos ? 'bg-slate-800 text-white' : 'text-slate-500'
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Alignment</label>
                  <div className="grid grid-cols-3 p-0.5 rounded-lg bg-slate-950 border border-slate-800">
                    {(['left', 'center', 'right'] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => setTextAlign(al)}
                        className={`py-1.5 text-[11px] rounded-md capitalize cursor-pointer ${
                          textAlign === al ? 'bg-slate-800 text-white' : 'text-slate-500'
                        }`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Size</span>
                    <span className="font-mono tabular-nums">{fontSize}px</span>
                  </label>
                  <input
                    type="range"
                    min={42}
                    max={116}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-violet-500"
                  />
                </div>
                <div>
                  <label className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Contrast scrim</span>
                    <span className="font-mono tabular-nums">{overlayDarkness}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={85}
                    value={overlayDarkness}
                    onChange={(e) => setOverlayDarkness(Number(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 cursor-pointer">
                  <span>Primary text</span>
                  <input
                    type="color"
                    value={headlineColor}
                    onChange={(e) => setHeadlineColor(e.target.value)}
                    className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 cursor-pointer">
                  <span>Accent line</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* AI Concepts & Image Generation */}
          <div className="p-5 rounded-2xl glass-panel space-y-4">
            <h2 className="text-xs font-semibold text-slate-200">AI Concepts & Image Generation</h2>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Video / Reel topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., My 2026 minimalist desk setup tour"
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Custom backdrop prompt ({t.common.optional})
              </label>
              <textarea
                rows={2}
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Dark studio desk with dramatic blue rim lighting…"
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleGenerateConcepts}
                disabled={loadingConcepts}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
              >
                {loadingConcepts ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Lightbulb className="w-3.5 h-3.5 text-violet-300" />
                )}
                <span>Generate 3 Concepts</span>
              </button>
              <button
                type="button"
                onClick={handleGenerateImage}
                disabled={loadingImage}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-lg studio-gradient-btn text-white cursor-pointer"
              >
                {loadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5" />
                )}
                <span>Generate AI Image</span>
              </button>
            </div>

            {error && <ErrorNotice message={error} />}
            {setupMsg && (
              <SetupBanner
                title={t.common.setupRequired}
                message={setupMsg}
                onDismiss={() => setSetupMsg('')}
              />
            )}
          </div>
        </div>

        {/* Live Canvas Preview & Concepts Column */}
        <div className="xl:col-span-7 space-y-5">
          <div className="p-5 rounded-2xl glass-panel space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Live canvas preview</span>
              <span className="font-mono tabular-nums">
                {activePreset.w} × {activePreset.h} px ({activePreset.ratio})
              </span>
            </div>
            <div className="rounded-xl overflow-hidden bg-[#04060B] border border-slate-800/90 flex items-center justify-center p-2">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[540px] w-auto h-auto rounded-lg"
              />
            </div>
          </div>

          {concepts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">Creative concepts</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {concepts.map((concept, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl glass-panel flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-violet-300">
                        Concept {idx + 1} · {concept.title}
                      </p>
                      <p className="text-sm font-bold text-white leading-snug">
                        {concept.overlayHeadline}
                      </p>
                      <p className="text-xs text-slate-400">{concept.overlaySubtext}</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                        {concept.visualDirection}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Palette: {concept.colorPalette}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setHeadline(concept.overlayHeadline.toUpperCase());
                          setSubtext(concept.overlaySubtext);
                          setImagePrompt(concept.imagePrompt);
                        }}
                        className="flex-1 py-1.5 px-2.5 text-[11px] font-medium rounded-lg bg-violet-600/20 border border-violet-500/40 text-violet-100 hover:bg-violet-600/35 cursor-pointer"
                      >
                        Apply to Canvas
                      </button>
                      <CopyButton
                        text={concept.imagePrompt}
                        label={t.common.copy}
                        copiedLabel={t.common.copied}
                        className="py-1.5 px-2 text-[11px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
