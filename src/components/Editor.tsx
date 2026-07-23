import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Type, Image as ImageIcon, Sticker as StickerIcon, Shapes, Download, Save,
  Trash2, Copy, Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown,
  Undo, Redo, FlipHorizontal, FlipVertical, Layers, X, RotateCw,
  Square, Circle, Triangle, Star, Heart, ArrowRight, MessageSquare,
  Grid3x3, ZoomIn, ZoomOut, Sun, Contrast, Droplet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_TEXT_STYLE, CANVAS_PRESETS, FONT_OPTIONS, BLEND_MODES, IMAGE_FILTERS } from '../types';
import type { Layer, MemeProject, CanvasFormat, ImageFilter, TextStyle, BlendMode, LayerType } from '../types';
import { TEMPLATES, STICKERS } from '../lib/data';
import { renderToCanvas, preloadImage, downloadCanvas, generateThumbnail } from '../lib/canvasRenderer';

type Tool = 'select' | 'text' | 'image' | 'sticker' | 'shape';

function makeLayer(type: LayerType, partial: Partial<Layer> = {}): Layer {
  return { id: crypto.randomUUID(), type, name: partial.name || type, visible: true, locked: false, x: 200, y: 200, width: 400, height: 100, rotation: 0, opacity: 1, blendMode: 'normal', ...partial };
}

function makeProject(format: CanvasFormat = 'square'): MemeProject {
  const p = CANVAS_PRESETS[format];
  return { id: crypto.randomUUID(), name: 'Untitled Meme', format, canvasWidth: p.width, canvasHeight: p.height, background: '#ffffff', layers: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), favorite: false };
}

const SHAPE_OPTIONS: { id: NonNullable<Layer['shape']>; Icon: typeof Square }[] = [
  { id: 'rect', Icon: Square }, { id: 'circle', Icon: Circle }, { id: 'triangle', Icon: Triangle },
  { id: 'star', Icon: Star }, { id: 'heart', Icon: Heart }, { id: 'arrow', Icon: ArrowRight },
  { id: 'speech', Icon: MessageSquare },
];

export function Editor() {
  const { currentProject, setCurrentProject, saveProject, addToHistory, showToast, settings } = useApp();
  const [project, setProject] = useState<MemeProject>(() => currentProject || makeProject(settings.canvasSize));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>('select');
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [hist, setHist] = useState<MemeProject[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [showImage, setShowImage] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, lx: 0, ly: 0 });

  const selected = project.layers.find(l => l.id === selectedId) || null;

  const pushHist = useCallback((p: MemeProject) => {
    setHist(prev => { const n = prev.slice(0, Math.max(0, histIdx) + 1); n.push(JSON.parse(JSON.stringify(p))); return n.slice(-50); });
    setHistIdx(i => Math.min(i + 1, 49));
  }, [histIdx]);

  const updateProject = useCallback((fn: (p: MemeProject) => MemeProject, record = true) => {
    setProject(prev => { const next = fn(prev); if (record) pushHist(next); return next; });
  }, [pushHist]);

  useEffect(() => { if (canvasRef.current) renderToCanvas(project, canvasRef.current, zoom); }, [project, zoom]);
  useEffect(() => { project.layers.forEach(l => { if (l.src) preloadImage(l.src).catch(() => {}); }); }, [project.layers]);
  useEffect(() => { if (!settings.autoSave) return; const t = setTimeout(() => setCurrentProject(project), 2000); return () => clearTimeout(t); }, [project, settings.autoSave, setCurrentProject]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return;
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) { e.preventDefault(); deleteLayer(selectedId); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [histIdx, hist.length, selectedId]);

  const undo = () => { if (histIdx > 0) { setHistIdx(histIdx - 1); setProject(JSON.parse(JSON.stringify(hist[histIdx - 1]))); } };
  const redo = () => { if (histIdx < hist.length - 1) { setHistIdx(histIdx + 1); setProject(JSON.parse(JSON.stringify(hist[histIdx + 1]))); } };

  const addText = (text = 'YOUR TEXT HERE') => {
    const l = makeLayer('text', { name: 'Text', text, textStyle: { ...DEFAULT_TEXT_STYLE }, x: project.canvasWidth / 2 - 200, y: 80, width: 400, height: 80 });
    updateProject(p => ({ ...p, layers: [...p.layers, l] })); setSelectedId(l.id); setTool('select');
  };
  const addImage = (src: string) => {
    preloadImage(src).then(img => {
      const r = img.naturalWidth / img.naturalHeight; const w = Math.min(project.canvasWidth * 0.8, img.naturalWidth); const h = w / r;
      const l = makeLayer('image', { name: 'Image', src, x: (project.canvasWidth - w) / 2, y: (project.canvasHeight - h) / 2, width: w, height: h, brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0, filter: 'none', flipH: false, flipV: false });
      updateProject(p => ({ ...p, layers: [...p.layers, l] })); setSelectedId(l.id);
    });
  };
  const addSticker = (emoji: string) => {
    const l = makeLayer('sticker', { name: `Sticker ${emoji}`, text: emoji, x: project.canvasWidth / 2 - 50, y: project.canvasHeight / 2 - 50, width: 100, height: 100 });
    updateProject(p => ({ ...p, layers: [...p.layers, l] })); setSelectedId(l.id); setShowStickers(false);
  };
  const addShape = (shape: NonNullable<Layer['shape']>) => {
    const l = makeLayer('shape', { name: `Shape ${shape}`, shape, fillColor: '#f97316', strokeColor: '#000000', shapeStrokeWidth: 0, x: project.canvasWidth / 2 - 100, y: project.canvasHeight / 2 - 100, width: 200, height: 200 });
    updateProject(p => ({ ...p, layers: [...p.layers, l] })); setSelectedId(l.id); setTool('select');
  };
  const deleteLayer = (id: string) => { updateProject(p => ({ ...p, layers: p.layers.filter(l => l.id !== id) })); if (selectedId === id) setSelectedId(null); };
  const duplicateLayer = (id: string) => { const o = project.layers.find(l => l.id === id); if (!o) return; const c = { ...JSON.parse(JSON.stringify(o)), id: crypto.randomUUID(), x: o.x + 20, y: o.y + 20, name: `${o.name} copy` }; updateProject(p => ({ ...p, layers: [...p.layers, c] })); setSelectedId(c.id); };

  const updateLayer = useCallback((id: string, patch: Omit<Partial<Layer>, 'textStyle'> & { textStyle?: Partial<TextStyle> }) => {
    updateProject(p => ({ ...p, layers: p.layers.map(l => {
      if (l.id !== id) return l;
      const { textStyle, ...rest } = patch;
      if (textStyle && l.textStyle) return { ...l, ...rest, textStyle: { ...l.textStyle, ...textStyle } as TextStyle };
      return { ...l, ...rest };
    }) }));
  }, [updateProject]);

  const moveLayer = (id: string, dir: 'up' | 'down') => {
    updateProject(p => { const ls = [...p.layers]; const i = ls.findIndex(l => l.id === id); if (i < 0) return p; const s = dir === 'up' ? i + 1 : i - 1; if (s < 0 || s >= ls.length) return p; [ls[i], ls[s]] = [ls[s], ls[i]]; return { ...p, layers: ls }; });
  };
  const toggleVis = (id: string) => updateLayer(id, { visible: !project.layers.find(l => l.id === id)?.visible });
  const toggleLock = (id: string) => updateLayer(id, { locked: !project.layers.find(l => l.id === id)?.locked });

  const getPos = (e: React.MouseEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (project.canvasWidth / r.width), y: (e.clientY - r.top) * (project.canvasHeight / r.height) };
  };
  const onDown = (e: React.MouseEvent) => {
    if (tool !== 'select') return;
    const pos = getPos(e);
    let hit: Layer | null = null;
    for (let i = project.layers.length - 1; i >= 0; i--) { const l = project.layers[i]; if (!l.visible || l.locked) continue; if (pos.x >= l.x && pos.x <= l.x + l.width && pos.y >= l.y && pos.y <= l.y + l.height) { hit = l; break; } }
    if (hit) { setSelectedId(hit.id); dragging.current = true; dragStart.current = { x: pos.x, y: pos.y, lx: hit.x, ly: hit.y }; } else setSelectedId(null);
  };
  const onMove = (e: React.MouseEvent) => { if (!dragging.current || !selectedId) return; const pos = getPos(e); updateLayer(selectedId, { x: dragStart.current.lx + (pos.x - dragStart.current.x), y: dragStart.current.ly + (pos.y - dragStart.current.y) }); };
  const onUp = () => { dragging.current = false; };

  const handleSave = () => { const thumb = generateThumbnail(project); const s = { ...project, thumbnail: thumb, updatedAt: new Date().toISOString() }; saveProject(s); addToHistory(s); showToast('Project saved', 'success'); };
  const handleExport = (fmt: 'png' | 'jpeg' | 'webp' | 'pdf' | 'svg', transparent = false) => { downloadCanvas(project, fmt, { quality: settings.exportQuality, transparent }); setShowExport(false); showToast(`Exported as ${fmt.toUpperCase()}`, 'success'); };
  const handleFormat = (f: CanvasFormat) => { const p = CANVAS_PRESETS[f]; updateProject(pr => ({ ...pr, format: f, canvasWidth: p.width, canvasHeight: p.height })); };
  const handleFile = (file: File) => { if (file.size > 10 * 1024 * 1024) { showToast('File too large (max 10MB)', 'error'); return; } const r = new FileReader(); r.onload = () => addImage(r.result as string); r.readAsDataURL(file); };
  const applyTemplate = (id: string) => {
    const t = TEMPLATES.find(x => x.id === id); if (!t) return;
    preloadImage(t.image).then(() => {
      const layers: Layer[] = [makeLayer('image', { name: 'BG', src: t.image, x: 0, y: 0, width: t.width, height: t.height, brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0, filter: 'none', flipH: false, flipV: false })];
      if (t.topText) layers.push(makeLayer('text', { name: 'Top', text: t.topText, textStyle: { ...DEFAULT_TEXT_STYLE }, x: t.width * 0.1, y: 20, width: t.width * 0.8, height: 80 }));
      if (t.bottomText) layers.push(makeLayer('text', { name: 'Bottom', text: t.bottomText, textStyle: { ...DEFAULT_TEXT_STYLE }, x: t.width * 0.1, y: t.height - 100, width: t.width * 0.8, height: 80 }));
      updateProject(p => ({ ...p, canvasWidth: t.width, canvasHeight: t.height, format: 'custom', layers })); setShowTemplates(false); showToast('Template applied', 'success');
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] gap-3 fade-in-up">
      <div className="card !p-3 flex flex-wrap items-center gap-2">
        <input value={project.name} onChange={e => updateProject(p => ({ ...p, name: e.target.value }), false)} className="input-field !py-1.5 text-sm font-medium" style={{ width: '160px' }} />
        <div className="h-6 w-px bg-slate-700/50" />
        <button onClick={() => setTool('select')} className={`btn-ghost ${tool === 'select' ? '!text-orange-400 !bg-orange-500/10' : ''}`} title="Select"><Layers className="w-4 h-4" /></button>
        <button onClick={() => addText()} className="btn-ghost" title="Add Text"><Type className="w-4 h-4" /></button>
        <button onClick={() => setShowImage(true)} className="btn-ghost" title="Add Image"><ImageIcon className="w-4 h-4" /></button>
        <button onClick={() => setShowStickers(true)} className="btn-ghost" title="Add Sticker"><StickerIcon className="w-4 h-4" /></button>
        <button onClick={() => setTool('shape')} className={`btn-ghost ${tool === 'shape' ? '!text-orange-400 !bg-orange-500/10' : ''}`} title="Shapes"><Shapes className="w-4 h-4" /></button>
        <div className="h-6 w-px bg-slate-700/50" />
        <button onClick={undo} disabled={histIdx <= 0} className="btn-ghost disabled:opacity-30" title="Undo"><Undo className="w-4 h-4" /></button>
        <button onClick={redo} disabled={histIdx >= hist.length - 1} className="btn-ghost disabled:opacity-30" title="Redo"><Redo className="w-4 h-4" /></button>
        <div className="h-6 w-px bg-slate-700/50" />
        <button onClick={() => setShowTemplates(true)} className="btn-secondary !py-1.5 text-xs">Templates</button>
        <select value={project.format} onChange={e => handleFormat(e.target.value as CanvasFormat)} className="input-field !py-1.5 text-xs" style={{ width: '120px' }}>{Object.entries(CANVAS_PRESETS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <div className="h-6 w-px bg-slate-700/50" />
        <button onClick={() => setZoom(z => Math.max(0.25, z - 0.1))} className="btn-ghost" title="Zoom out"><ZoomOut className="w-4 h-4" /></button>
        <span className="text-xs w-10 text-center" style={{ color: 'var(--text-secondary)' }}>{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.min(3, z + 0.1))} className="btn-ghost" title="Zoom in"><ZoomIn className="w-4 h-4" /></button>
        <button onClick={() => setShowGrid(g => !g)} className={`btn-ghost ${showGrid ? '!text-orange-400' : ''}`} title="Grid"><Grid3x3 className="w-4 h-4" /></button>
        <div className="flex-1" />
        <button onClick={handleSave} className="btn-secondary !py-1.5 text-xs flex items-center gap-1.5"><Save className="w-3.5 h-3.5" /> Save</button>
        <button onClick={() => setShowExport(true)} className="btn-primary !py-1.5 text-xs flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Export</button>
      </div>

      <div className="flex flex-1 gap-3 min-h-0">
        {tool === 'shape' && (
          <div className="card !p-3 w-56 flex-shrink-0 overflow-y-auto">
            <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>SHAPES</h3>
            <div className="grid grid-cols-4 gap-2">
              {SHAPE_OPTIONS.map(s => { const Icon = s.Icon; return <button key={s.id} onClick={() => addShape(s.id)} className="aspect-square rounded-lg border border-slate-700/40 hover:border-orange-500 flex items-center justify-center transition-colors"><Icon className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} /></button>; })}
            </div>
          </div>
        )}

        <div className="flex-1 card !p-4 overflow-auto flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
          <div className="relative shadow-2xl" style={{ width: project.canvasWidth * zoom, height: project.canvasHeight * zoom }}>
            <canvas ref={canvasRef} onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp} className="absolute inset-0 cursor-move" style={{ width: '100%', height: '100%' }} />
            {showGrid && <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: `${40 * zoom}px ${40 * zoom}px` }} />}
            {selected && <div className="absolute pointer-events-none border-2 border-orange-500" style={{ left: selected.x * zoom, top: selected.y * zoom, width: selected.width * zoom, height: selected.height * zoom, transform: `rotate(${selected.rotation}deg)`, transformOrigin: 'center' }} />}
          </div>
        </div>

        <div className="w-72 flex-shrink-0 flex flex-col gap-3 min-h-0">
          <div className="card !p-4 flex-1 overflow-y-auto">
            <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>PROPERTIES</h3>
            {!selected ? (
              <p className="text-sm text-center py-8" style={{ color: 'var(--text-secondary)' }}>Select a layer to edit</p>
            ) : (
              <div className="space-y-3">
                <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Name</label><input value={selected.name} onChange={e => updateLayer(selected.id, { name: e.target.value })} className="input-field !py-1.5 text-sm" /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>X</label><input type="number" value={Math.round(selected.x)} onChange={e => updateLayer(selected.id, { x: +e.target.value })} className="input-field !py-1.5 text-sm" /></div>
                  <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Y</label><input type="number" value={Math.round(selected.y)} onChange={e => updateLayer(selected.id, { y: +e.target.value })} className="input-field !py-1.5 text-sm" /></div>
                  <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>W</label><input type="number" value={Math.round(selected.width)} onChange={e => updateLayer(selected.id, { width: +e.target.value })} className="input-field !py-1.5 text-sm" /></div>
                  <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>H</label><input type="number" value={Math.round(selected.height)} onChange={e => updateLayer(selected.id, { height: +e.target.value })} className="input-field !py-1.5 text-sm" /></div>
                </div>
                <div><label className="text-xs mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><RotateCw className="w-3 h-3" /> Rotation: {Math.round(selected.rotation)}°</label><input type="range" min={0} max={360} value={selected.rotation} onChange={e => updateLayer(selected.id, { rotation: +e.target.value })} className="w-full" /></div>
                <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Opacity: {Math.round(selected.opacity * 100)}%</label><input type="range" min={0} max={100} value={selected.opacity * 100} onChange={e => updateLayer(selected.id, { opacity: +e.target.value / 100 })} className="w-full" /></div>
                <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Blend Mode</label><select value={selected.blendMode} onChange={e => updateLayer(selected.id, { blendMode: e.target.value as BlendMode })} className="input-field !py-1.5 text-sm">{BLEND_MODES.map(b => <option key={b} value={b}>{b}</option>)}</select></div>

                {selected.type === 'text' && selected.textStyle && <TextProps layer={selected} updateLayer={updateLayer} />}
                {selected.type === 'image' && <ImageProps layer={selected} updateLayer={updateLayer} />}
                {selected.type === 'shape' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Fill</label><input type="color" value={selected.fillColor || '#f97316'} onChange={e => updateLayer(selected.id, { fillColor: e.target.value })} className="w-full h-9 rounded-lg cursor-pointer" /></div>
                    <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Stroke</label><input type="color" value={selected.strokeColor || '#000000'} onChange={e => updateLayer(selected.id, { strokeColor: e.target.value })} className="w-full h-9 rounded-lg cursor-pointer" /></div>
                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <button onClick={() => duplicateLayer(selected.id)} className="btn-ghost" title="Duplicate"><Copy className="w-4 h-4" /></button>
                  <button onClick={() => deleteLayer(selected.id)} className="btn-ghost" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  <button onClick={() => moveLayer(selected.id, 'up')} className="btn-ghost" title="Forward"><ChevronUp className="w-4 h-4" /></button>
                  <button onClick={() => moveLayer(selected.id, 'down')} className="btn-ghost" title="Backward"><ChevronDown className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>

          <div className="card !p-3 max-h-64 overflow-y-auto">
            <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>LAYERS ({project.layers.length})</h3>
            <div className="space-y-1">
              {project.layers.length === 0 && <p className="text-xs text-center py-4" style={{ color: 'var(--text-secondary)' }}>No layers yet</p>}
              {[...project.layers].reverse().map(l => (
                <div key={l.id} onClick={() => setSelectedId(l.id)} className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer text-xs ${selectedId === l.id ? 'bg-orange-500/15 border border-orange-500/30' : 'hover:bg-white/5'}`}>
                  <button onClick={e => { e.stopPropagation(); toggleVis(l.id); }} className="opacity-60 hover:opacity-100">{l.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}</button>
                  <button onClick={e => { e.stopPropagation(); toggleLock(l.id); }} className="opacity-60 hover:opacity-100">{l.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}</button>
                  <span className="flex-1 truncate" style={{ color: 'var(--text-primary)' }}>{l.name}</span>
                  <span className="text-[10px] uppercase opacity-50">{l.type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showImage && <Modal title="Add Image" onClose={() => setShowImage(false)}>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { if (e.target.files?.[0]) { handleFile(e.target.files[0]); setShowImage(false); } }} />
        <button onClick={() => fileRef.current?.click()} className="btn-primary w-full mb-4 flex items-center justify-center gap-2"><ImageIcon className="w-4 h-4" /> Upload from device</button>
        <p className="text-xs text-center mb-3" style={{ color: 'var(--text-secondary)' }}>Or pick a stock image:</p>
        <div className="grid grid-cols-3 gap-2">{TEMPLATES.slice(0, 9).map(t => <button key={t.id} onClick={() => { addImage(t.image); setShowImage(false); }} className="aspect-square rounded-lg overflow-hidden hover:ring-2 hover:ring-orange-500 transition-all"><img src={t.image} alt={t.name} className="w-full h-full object-cover" loading="lazy" /></button>)}</div>
      </Modal>}

      {showStickers && <Modal title="Sticker Library" onClose={() => setShowStickers(false)}>
        <div className="grid grid-cols-6 gap-2 max-h-80 overflow-y-auto">{STICKERS.map(s => <button key={s.id} onClick={() => addSticker(s.emoji)} className="aspect-square rounded-lg hover:bg-orange-500/10 flex items-center justify-center text-2xl transition-colors">{s.emoji}</button>)}</div>
      </Modal>}

      {showTemplates && <Modal title="Apply Template" onClose={() => setShowTemplates(false)}>
        <div className="grid grid-cols-3 gap-2 max-h-80 overflow-y-auto">{TEMPLATES.slice(0, 30).map(t => <button key={t.id} onClick={() => applyTemplate(t.id)} className="rounded-lg overflow-hidden hover:ring-2 hover:ring-orange-500 transition-all"><img src={t.image} alt={t.name} className="w-full aspect-square object-cover" loading="lazy" /><p className="text-xs p-1 truncate" style={{ color: 'var(--text-secondary)' }}>{t.name}</p></button>)}</div>
      </Modal>}

      {showExport && <Modal title="Export Meme" onClose={() => setShowExport(false)}>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Choose format:</p>
        <div className="grid grid-cols-2 gap-2 mb-4">{(['png', 'jpeg', 'webp', 'pdf', 'svg'] as const).map(f => <button key={f} onClick={() => handleExport(f)} className="btn-secondary text-sm uppercase">{f}</button>)}</div>
        <label className="text-xs flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}><input type="checkbox" id="transparent-export" /> Transparent background (PNG only)</label>
        <button onClick={() => { const tr = (document.getElementById('transparent-export') as HTMLInputElement)?.checked; handleExport('png', tr); }} className="btn-primary w-full mt-3 text-sm">Export Transparent PNG</button>
      </Modal>}
    </div>
  );
}

function TextProps({ layer, updateLayer }: { layer: Layer; updateLayer: (id: string, patch: Omit<Partial<Layer>, 'textStyle'> & { textStyle?: Partial<TextStyle> }) => void }) {
  const ts = layer.textStyle!;
  const set = (patch: Partial<TextStyle>) => updateLayer(layer.id, { textStyle: patch });
  return (
    <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Text</label><textarea value={layer.text || ''} onChange={e => updateLayer(layer.id, { text: e.target.value })} className="input-field !py-1.5 text-sm min-h-[60px] resize-y" /></div>
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Font</label><select value={ts.fontFamily} onChange={e => set({ fontFamily: e.target.value })} className="input-field !py-1.5 text-sm">{FONT_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
      <div className="grid grid-cols-2 gap-2">
        <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Size: {ts.fontSize}</label><input type="range" min={8} max={120} value={ts.fontSize} onChange={e => set({ fontSize: +e.target.value })} className="w-full" /></div>
        <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Weight</label><select value={ts.fontWeight} onChange={e => set({ fontWeight: +e.target.value })} className="input-field !py-1.5 text-sm"><option value={400}>Regular</option><option value={600}>Semibold</option><option value={700}>Bold</option><option value={900}>Black</option></select></div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Color</label><input type="color" value={ts.color} onChange={e => set({ color: e.target.value })} className="w-full h-9 rounded-lg cursor-pointer" /></div>
        <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Stroke</label><input type="color" value={ts.strokeColor} onChange={e => set({ strokeColor: e.target.value })} className="w-full h-9 rounded-lg cursor-pointer" /></div>
      </div>
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Stroke Width: {ts.strokeWidth}</label><input type="range" min={0} max={12} value={ts.strokeWidth} onChange={e => set({ strokeWidth: +e.target.value })} className="w-full" /></div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => set({ uppercase: !ts.uppercase })} className={`chip text-xs ${ts.uppercase ? 'active' : ''}`}>UPPERCASE</button>
        <button onClick={() => set({ fontStyle: ts.fontStyle === 'italic' ? 'normal' : 'italic' })} className={`chip text-xs ${ts.fontStyle === 'italic' ? 'active' : ''}`}>Italic</button>
        <button onClick={() => set({ shadow: !ts.shadow })} className={`chip text-xs ${ts.shadow ? 'active' : ''}`}>Shadow</button>
        <button onClick={() => set({ gradient: !ts.gradient })} className={`chip text-xs ${ts.gradient ? 'active' : ''}`}>Gradient</button>
      </div>
      {ts.gradient && <div className="grid grid-cols-2 gap-2"><input type="color" value={ts.gradientFrom} onChange={e => set({ gradientFrom: e.target.value })} className="w-full h-9 rounded-lg cursor-pointer" /><input type="color" value={ts.gradientTo} onChange={e => set({ gradientTo: e.target.value })} className="w-full h-9 rounded-lg cursor-pointer" /></div>}
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Align</label><div className="flex gap-1">{(['left', 'center', 'right'] as const).map(a => <button key={a} onClick={() => set({ align: a })} className={`chip text-xs ${ts.align === a ? 'active' : ''}`}>{a}</button>)}</div></div>
    </div>
  );
}

function ImageProps({ layer, updateLayer }: { layer: Layer; updateLayer: (id: string, patch: Omit<Partial<Layer>, 'textStyle'> & { textStyle?: Partial<TextStyle> }) => void }) {
  return (
    <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Filter</label><select value={layer.filter} onChange={e => updateLayer(layer.id, { filter: e.target.value as ImageFilter })} className="input-field !py-1.5 text-sm">{IMAGE_FILTERS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}</select></div>
      <div><label className="text-xs mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><Sun className="w-3 h-3" /> Brightness: {layer.brightness}%</label><input type="range" min={0} max={200} value={layer.brightness} onChange={e => updateLayer(layer.id, { brightness: +e.target.value })} className="w-full" /></div>
      <div><label className="text-xs mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><Contrast className="w-3 h-3" /> Contrast: {layer.contrast}%</label><input type="range" min={0} max={200} value={layer.contrast} onChange={e => updateLayer(layer.id, { contrast: +e.target.value })} className="w-full" /></div>
      <div><label className="text-xs mb-1 flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}><Droplet className="w-3 h-3" /> Saturation: {layer.saturation}%</label><input type="range" min={0} max={200} value={layer.saturation} onChange={e => updateLayer(layer.id, { saturation: +e.target.value })} className="w-full" /></div>
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Blur: {layer.blur}px</label><input type="range" min={0} max={20} value={layer.blur} onChange={e => updateLayer(layer.id, { blur: +e.target.value })} className="w-full" /></div>
      <div><label className="text-xs mb-1 block" style={{ color: 'var(--text-secondary)' }}>Hue: {layer.hue}°</label><input type="range" min={0} max={360} value={layer.hue} onChange={e => updateLayer(layer.id, { hue: +e.target.value })} className="w-full" /></div>
      <div className="flex gap-2">
        <button onClick={() => updateLayer(layer.id, { flipH: !layer.flipH })} className={`chip text-xs ${layer.flipH ? 'active' : ''}`}><FlipHorizontal className="w-3 h-3" /> Flip H</button>
        <button onClick={() => updateLayer(layer.id, { flipV: !layer.flipV })} className={`chip text-xs ${layer.flipV ? 'active' : ''}`}><FlipVertical className="w-3 h-3" /> Flip V</button>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div className="card max-w-lg w-full max-h-[80vh] overflow-y-auto scale-in" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3><button onClick={onClose} className="btn-ghost"><X className="w-5 h-5" /></button></div>
        {children}
      </div>
    </div>
  );
}
