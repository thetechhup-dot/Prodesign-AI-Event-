import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Palette, 
  Image as ImageIcon, 
  FileText, 
  Settings, 
  Globe,
  LayoutDashboard,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  RefreshCw
} from 'lucide-react';
import { AppState, ProjectInput, CreativeOutput, VisualSystem, Scene, Language } from './types';
import { INITIAL_INPUT, SCENE_TEMPLATES } from './constants';
import { Button, Input, Textarea, Card, Badge, cn } from './components/UI';
import { generateCreativeDirection, generateVisualSystem, generateScenePrompts, generateSceneImage } from './lib/gemini';
import ReactMarkdown from 'react-markdown';

export default function App() {
  const [state, setState] = useState<AppState>({
    step: 1,
    input: INITIAL_INPUT,
    scenes: [],
    isGenerating: false,
  });

  const [lang, setLang] = useState<Language>('en');

  const t = (en: string, ar: string) => (lang === 'en' ? en : ar);

  const updateInput = (field: keyof ProjectInput, value: any) => {
    setState(prev => ({
      ...prev,
      input: { ...prev.input, [field]: value }
    }));
  };

  const nextStep = () => setState(prev => ({ ...prev, step: prev.step + 1 }));
  const prevStep = () => setState(prev => ({ ...prev, step: Math.max(1, prev.step - 1) }));

  const handleGenerateCreative = async () => {
    setState(prev => ({ ...prev, isGenerating: true, error: undefined }));
    try {
      const result = await generateCreativeDirection(state.input);
      setState(prev => ({ ...prev, creativeOutput: result, isGenerating: false }));
      nextStep();
    } catch (err) {
      setState(prev => ({ ...prev, error: "Failed to generate creative direction. Please try again.", isGenerating: false }));
    }
  };

  const handleGenerateVisualSystem = async () => {
    if (!state.creativeOutput) return;
    setState(prev => ({ ...prev, isGenerating: true, error: undefined }));
    try {
      const system = await generateVisualSystem(state.input, state.creativeOutput);
      const scenes = await generateScenePrompts(state.input, system, SCENE_TEMPLATES.map(s => s.name));
      setState(prev => ({ ...prev, visualSystem: system, scenes, isGenerating: false }));
      nextStep();
    } catch (err) {
      setState(prev => ({ ...prev, error: "Failed to generate visual system. Please try again.", isGenerating: false }));
    }
  };

  const handleGenerateImage = async (sceneId: string) => {
    const scene = state.scenes.find(s => s.id === sceneId);
    if (!scene) return;

    setState(prev => ({ ...prev, isGenerating: true }));
    try {
      const imageUrl = await generateSceneImage(scene.detailedPrompt);
      setState(prev => ({
        ...prev,
        scenes: prev.scenes.map(s => s.id === sceneId ? { ...s, imageUrl } : s),
        isGenerating: false
      }));
    } catch (err) {
      setState(prev => ({ ...prev, error: "Failed to generate image.", isGenerating: false }));
    }
  };

  const steps = [
    { id: 1, name: t('Project Details', 'تفاصيل المشروع'), icon: FileText },
    { id: 2, name: t('Creative Intelligence', 'الذكاء الإبداعي'), icon: Sparkles },
    { id: 3, name: t('Visual System', 'النظام البصري'), icon: Palette },
    { id: 4, name: t('Scene Generator', 'مولد المشاهد'), icon: ImageIcon },
    { id: 5, name: t('Output Pack', 'حزمة المخرجات'), icon: LayoutDashboard },
  ];

  return (
    <div className={cn("min-h-screen bg-slate-50 flex flex-col font-sans", lang === 'ar' ? 'rtl' : 'ltr')}>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-lg">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-none">Prodesign AI</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-1">Event Visual System</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="gap-2"
          >
            <Globe className="w-4 h-4" />
            {lang === 'en' ? 'العربية' : 'English'}
          </Button>
          <div className="h-8 w-[1px] bg-slate-200" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
              <Settings className="w-4 h-4 text-slate-600" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col p-4 hidden md:flex">
          <nav className="space-y-1">
            {steps.map((s) => (
              <button
                key={s.id}
                disabled={s.id > state.step}
                onClick={() => setState(prev => ({ ...prev, step: s.id }))}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  state.step === s.id 
                    ? "bg-red-50 text-red-600" 
                    : s.id < state.step 
                      ? "text-slate-600 hover:bg-slate-50" 
                      : "text-slate-400 cursor-not-allowed"
                )}
              >
                <s.icon className={cn("w-4 h-4", state.step === s.id ? "text-red-600" : "text-slate-400")} />
                {s.name}
                {s.id < state.step && <CheckCircle2 className="w-3.5 h-3.5 ml-auto text-green-500" />}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-4 border-t border-slate-100">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">{t('Current Mode', 'الوضع الحالي')}</p>
              <div className="flex gap-2">
                <Button 
                  variant={state.input.mode === 'quick' ? 'secondary' : 'ghost'} 
                  size="sm" 
                  className="flex-1 text-[10px]"
                  onClick={() => updateInput('mode', 'quick')}
                >
                  {t('Quick', 'سريع')}
                </Button>
                <Button 
                  variant={state.input.mode === 'director' ? 'secondary' : 'ghost'} 
                  size="sm" 
                  className="flex-1 text-[10px]"
                  onClick={() => updateInput('mode', 'director')}
                >
                  {t('Director', 'مخرج')}
                </Button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-4xl mx-auto">
            {state.error && (
              <div className="mb-6 bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 text-red-700">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm">{state.error}</p>
              </div>
            )}

            <AnimatePresence mode="wait">
              {state.step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{t('Project Foundation', 'أساس المشروع')}</h2>
                      <p className="text-slate-500 mt-1">{t('Define the core parameters of your creative project.', 'حدد المعايير الأساسية لمشروعك الإبداعي.')}</p>
                    </div>
                    <Badge variant="red">{t('Step 1 of 5', 'الخطوة 1 من 5')}</Badge>
                  </div>

                  <Card className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input 
                        label={t('Project Name', 'اسم المشروع')} 
                        placeholder="e.g. SAB Risk Lab 2026" 
                        value={state.input.projectName}
                        onChange={(e) => updateInput('projectName', e.target.value)}
                      />
                      <Input 
                        label={t('Client', 'العميل')} 
                        placeholder="e.g. SAB" 
                        value={state.input.client}
                        onChange={(e) => updateInput('client', e.target.value)}
                      />
                      <Input 
                        label={t('Event Type', 'نوع الفعالية')} 
                        value={state.input.eventType}
                        onChange={(e) => updateInput('eventType', e.target.value)}
                      />
                      <Input 
                        label={t('Location', 'الموقع')} 
                        value={state.input.location}
                        onChange={(e) => updateInput('location', e.target.value)}
                      />
                    </div>

                    <div className="space-y-6">
                      <Textarea 
                        label={t('Objective', 'الهدف')} 
                        placeholder={t('What is the main goal of this event?', 'ما هو الهدف الرئيسي من هذه الفعالية؟')} 
                        value={state.input.objective}
                        onChange={(e) => updateInput('objective', e.target.value)}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input 
                          label={t('Message', 'الرسالة')} 
                          value={state.input.message}
                          onChange={(e) => updateInput('message', e.target.value)}
                        />
                        <Input 
                          label={t('Tagline', 'الشعار اللفظي')} 
                          value={state.input.tagline}
                          onChange={(e) => updateInput('tagline', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Input 
                        label={t('Brand Colors', 'ألوان العلامة التجارية')} 
                        value={state.input.brandColors}
                        onChange={(e) => updateInput('brandColors', e.target.value)}
                      />
                      <Input 
                        label={t('Style', 'النمط')} 
                        value={state.input.style}
                        onChange={(e) => updateInput('style', e.target.value)}
                      />
                      <Input 
                        label={t('Luxury Level', 'مستوى الفخامة')} 
                        value={state.input.luxuryLevel}
                        onChange={(e) => updateInput('luxuryLevel', e.target.value)}
                      />
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-sm font-bold text-slate-900">{t('Reference Upload', 'تحميل المراجع')}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['Logos', 'Venue', 'Booth', 'Character'].map((ref) => (
                          <div key={ref} className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-red-300 transition-colors cursor-pointer group">
                            <Plus className="w-5 h-5 text-slate-400 group-hover:text-red-500" />
                            <span className="text-[10px] font-bold text-slate-500 uppercase">{t(ref, ref)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button 
                        onClick={handleGenerateCreative} 
                        isLoading={state.isGenerating}
                        className="gap-2"
                      >
                        {t('Generate Creative Direction', 'توليد التوجه الإبداعي')}
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )}

              {state.step === 2 && state.creativeOutput && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{t('Creative Intelligence', 'الذكاء الإبداعي')}</h2>
                      <p className="text-slate-500 mt-1">{t('AI-generated strategic direction for your event.', 'التوجه الاستراتيجي المولد بالذكاء الاصطناعي لفعاليتك.')}</p>
                    </div>
                    <Badge variant="red">{t('Step 2 of 5', 'الخطوة 2 من 5')}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-6 md:col-span-2 space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider">{t('The Big Idea', 'الفكرة الكبرى')}</h3>
                        <p className="text-xl font-bold text-slate-900">{state.creativeOutput.bigIdea}</p>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-slate-900">{t('Creative Direction', 'التوجه الإبداعي')}</h3>
                        <div className="text-slate-600 text-sm leading-relaxed prose prose-slate max-w-none">
                          <ReactMarkdown>{state.creativeOutput.creativeDirection}</ReactMarkdown>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-sm font-bold text-slate-900">{t('Art Direction', 'التوجه الفني')}</h3>
                        <div className="text-slate-600 text-sm leading-relaxed prose prose-slate max-w-none">
                          <ReactMarkdown>{state.creativeOutput.artDirection}</ReactMarkdown>
                        </div>
                      </div>
                    </Card>

                    <div className="space-y-6">
                      <Card className="p-6 bg-slate-900 text-white">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t('Visual DNA', 'الحمض النووي البصري')}</h3>
                        <p className="text-sm leading-relaxed italic">"{state.creativeOutput.visualDNA}"</p>
                      </Card>
                      <Card className="p-6">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">{t('Emotional Tone', 'النبرة العاطفية')}</h3>
                        <p className="text-sm font-medium text-slate-900">{state.creativeOutput.emotionalTone}</p>
                      </Card>
                      <Card className="p-6">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">{t('Audience Perception', 'تصور الجمهور')}</h3>
                        <p className="text-sm text-slate-600">{state.creativeOutput.audiencePerception}</p>
                      </Card>
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={prevStep} className="gap-2">
                      <ChevronLeft className="w-4 h-4" />
                      {t('Back', 'رجوع')}
                    </Button>
                    <Button onClick={handleGenerateVisualSystem} isLoading={state.isGenerating} className="gap-2">
                      {t('Build Visual System', 'بناء النظام البصري')}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {state.step === 3 && state.visualSystem && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{t('Visual System Builder', 'بناء النظام البصري')}</h2>
                      <p className="text-slate-500 mt-1">{t('Enforcing consistency across all AI-generated scenes.', 'فرض الاتساق عبر جميع المشاهد المولدة بالذكاء الاصطناعي.')}</p>
                    </div>
                    <Badge variant="red">{t('Step 3 of 5', 'الخطوة 3 من 5')}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6 space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Settings className="w-4 h-4 text-red-600" />
                        {t('Core Parameters', 'المعايير الأساسية')}
                      </h3>
                      <div className="space-y-4 text-sm">
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">{t('Environment', 'البيئة')}</span>
                          <span className="font-medium text-slate-900">{state.visualSystem.environment}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">{t('Lighting', 'الإضاءة')}</span>
                          <span className="font-medium text-slate-900">{state.visualSystem.lighting}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">{t('Camera', 'الكاميرا')}</span>
                          <span className="font-medium text-slate-900">{state.visualSystem.camera}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">{t('Realism', 'الواقعية')}</span>
                          <span className="font-medium text-slate-900">{state.visualSystem.realismLevel}</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-6 space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        {t('Consistency Rules', 'قواعد الاتساق')}
                      </h3>
                      <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600 leading-relaxed italic">
                        {state.visualSystem.consistencyRules}
                      </div>
                    </Card>

                    <Card className="p-6 space-y-4">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2 text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        {t('Negative Prompts', 'الموجهات السلبية')}
                      </h3>
                      <div className="bg-red-50 rounded-lg p-4 text-xs text-red-700 font-mono">
                        {state.visualSystem.negativePrompts}
                      </div>
                    </Card>

                    <Card className="p-6 md:col-span-2 space-y-4">
                      <h3 className="font-bold text-slate-900">{t('Artistic Framework', 'الإطار الفني')}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-400 uppercase">{t('Color System', 'نظام الألوان')}</p>
                          <p className="text-sm text-slate-700">{state.visualSystem.colorSystem}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-400 uppercase">{t('Materials', 'المواد')}</p>
                          <p className="text-sm text-slate-700">{state.visualSystem.materials}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-400 uppercase">{t('Branding', 'الهوية البصرية')}</p>
                          <p className="text-sm text-slate-700">{state.visualSystem.brandingIntegration}</p>
                        </div>
                      </div>
                    </Card>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={prevStep} className="gap-2">
                      <ChevronLeft className="w-4 h-4" />
                      {t('Back', 'رجوع')}
                    </Button>
                    <Button onClick={nextStep} className="gap-2">
                      {t('Generate Scene Pack', 'توليد حزمة المشاهد')}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {state.step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{t('Scene Generator', 'مولد المشاهد')}</h2>
                      <p className="text-slate-500 mt-1">{t('Visualize each zone with AI-driven precision.', 'تخيل كل منطقة بدقة مدفوعة بالذكاء الاصطناعي.')}</p>
                    </div>
                    <Badge variant="red">{t('Step 4 of 5', 'الخطوة 4 من 5')}</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {state.scenes.map((scene) => (
                      <Card key={scene.id} className="flex flex-col md:flex-row overflow-hidden">
                        <div className="w-full md:w-1/3 bg-slate-100 aspect-video md:aspect-auto relative group">
                          {scene.imageUrl ? (
                            <img 
                              src={scene.imageUrl} 
                              alt={scene.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                              <ImageIcon className="w-10 h-10 text-slate-300 mb-2" />
                              <p className="text-xs text-slate-400">{t('No image generated yet', 'لم يتم توليد صورة بعد')}</p>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button 
                              size="sm" 
                              variant="secondary" 
                              className="gap-2"
                              onClick={() => handleGenerateImage(scene.id)}
                              isLoading={state.isGenerating}
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              {scene.imageUrl ? t('Regenerate', 'إعادة توليد') : t('Generate Visual', 'توليد بصري')}
                            </Button>
                          </div>
                        </div>
                        <div className="flex-1 p-6 space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-slate-900">{scene.name}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">{scene.purpose}</p>
                            </div>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => {
                              navigator.clipboard.writeText(scene.detailedPrompt);
                            }}>
                              <Copy className="w-4 h-4" />
                            </Button>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-2">{scene.description}</p>
                          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t('Master Prompt', 'الموجه الأساسي')}</p>
                            <p className="text-xs text-slate-500 font-mono line-clamp-3">{scene.detailedPrompt}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={prevStep} className="gap-2">
                      <ChevronLeft className="w-4 h-4" />
                      {t('Back', 'رجوع')}
                    </Button>
                    <Button onClick={nextStep} className="gap-2">
                      {t('Finalize Pack', 'إنهاء الحزمة')}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {state.step === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{t('Presentation Pack', 'حزمة العرض')}</h2>
                      <p className="text-slate-500 mt-1">{t('Your project is ready for presentation.', 'مشروعك جاهز للعرض.')}</p>
                    </div>
                    <Badge variant="red">{t('Complete', 'مكتمل')}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6 space-y-6">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-red-600" />
                        {t('Creative Summary', 'الملخص الإبداعي')}
                      </h3>
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-xl">
                          <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t('Project', 'المشروع')}</p>
                          <p className="text-sm font-bold text-slate-900">{state.input.projectName}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl">
                          <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t('The Big Idea', 'الفكرة الكبرى')}</p>
                          <p className="text-sm text-slate-700">{state.creativeOutput?.bigIdea}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl">
                          <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t('Visual DNA', 'الحمض النووي البصري')}</p>
                          <p className="text-sm text-slate-700 italic">{state.creativeOutput?.visualDNA}</p>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-6 space-y-6">
                      <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Download className="w-4 h-4 text-red-600" />
                        {t('Export Options', 'خيارات التصدير')}
                      </h3>
                      <div className="space-y-3">
                        <Button variant="outline" className="w-full justify-start gap-3 h-14">
                          <div className="bg-red-50 p-2 rounded-lg">
                            <FileText className="w-4 h-4 text-red-600" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-bold">{t('Creative Strategy PDF', 'استراتيجية إبداعية PDF')}</p>
                            <p className="text-[10px] text-slate-500">{t('Full direction and visual system', 'التوجه الكامل والنظام البصري')}</p>
                          </div>
                        </Button>
                        <Button variant="outline" className="w-full justify-start gap-3 h-14">
                          <div className="bg-blue-50 p-2 rounded-lg">
                            <ImageIcon className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-bold">{t('Scene Prompt Pack', 'حزمة موجهات المشاهد')}</p>
                            <p className="text-[10px] text-slate-500">{t('Ready for Midjourney / DALL-E', 'جاهز لـ Midjourney / DALL-E')}</p>
                          </div>
                        </Button>
                        <Button variant="outline" className="w-full justify-start gap-3 h-14">
                          <div className="bg-green-50 p-2 rounded-lg">
                            <LayoutDashboard className="text-green-600 w-4 h-4" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-bold">{t('Presentation Slides', 'شرائح العرض')}</p>
                            <p className="text-[10px] text-slate-500">{t('Export as PowerPoint / Keynote', 'تصدير كـ PowerPoint / Keynote')}</p>
                          </div>
                        </Button>
                      </div>
                    </Card>
                  </div>

                  <div className="flex justify-center">
                    <Button size="lg" className="px-12 gap-2" onClick={() => setState({ ...state, step: 1 })}>
                      <Plus className="w-5 h-5" />
                      {t('Start New Project', 'بدء مشروع جديد')}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Footer / Status Bar */}
      <footer className="bg-white border-t border-slate-200 h-10 flex items-center justify-between px-6 text-[10px] font-medium text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            AI ENGINE: GEMINI 3.1 PRO
          </span>
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            VISUAL ENGINE: FLASH IMAGE
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span>PRODESIGN © 2026</span>
          <span>RIYADH, KSA</span>
        </div>
      </footer>
    </div>
  );
}
