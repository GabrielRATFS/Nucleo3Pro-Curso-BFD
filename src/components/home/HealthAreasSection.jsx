import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Lightbulb,
  Microscope,
  Pill,
  ShieldPlus,
  Stethoscope,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { AREA_CATEGORIES, HEALTH_AREAS } from './homeData';

const AREA_ICONS = {
  'legislacao-sus': ShieldPlus,
  'anatomia-fisiologia': HeartPulse,
  'farmacologia-clinica': Pill,
  'enfermagem-clinica': Stethoscope,
  'urgencia-emergencia': Activity,
  'saude-coletiva': Microscope,
};

export default function HealthAreasSection() {
  const [selectedCategory, setSelectedCategory] = useState('todas');
  const [activeArea, setActiveArea] = useState(null);

  const filteredAreas =
    selectedCategory === 'todas'
      ? HEALTH_AREAS
      : HEALTH_AREAS.filter((area) => area.categoria === selectedCategory);

  const ActiveIcon = activeArea ? AREA_ICONS[activeArea.id] || Stethoscope : Stethoscope;

  return (
    <section
      id="areas-saude"
      aria-labelledby="areas-heading"
      className="border-y border-slate-100 bg-[#F7FBFD] py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-14">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-semibold tracking-wider text-[#1095B0] uppercase">
            Matriz de conhecimentos em saúde
          </p>
          <h2
            id="areas-heading"
            className="mt-2 mb-3! text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Áreas avaliadas nos simulados
          </h2>
          <p className="m-0 text-base leading-relaxed text-slate-600">
            Filtre por especialidade e clique em qualquer card para explorar
            os tópicos mais cobrados em provas da área da saúde.
          </p>
        </div>

        {/* Filtro por categoria em abas com indicador inferior */}
        <div
          role="tablist"
          aria-label="Filtrar áreas da saúde"
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-200/90"
        >
          {AREA_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count =
              cat.id === 'todas'
                ? HEALTH_AREAS.length
                : HEALTH_AREAS.filter((area) => area.categoria === cat.id).length;

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'relative -mb-px inline-flex shrink-0 cursor-pointer items-center gap-2 border-b-2 px-1 pb-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1095B0]',
                  isActive
                    ? 'border-[#0C6E85] text-[#0C6E85]'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                )}
              >
                <span>{cat.label}</span>
                <span
                  className={cn(
                    'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold transition-colors',
                    isActive
                      ? 'bg-[#0C6E85] text-white'
                      : 'bg-slate-200/80 text-slate-600'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid de Cards das Áreas */}
        <div
          role="tabpanel"
          aria-live="polite"
          className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredAreas.map((area) => {
            const Icon = AREA_ICONS[area.id] || Stethoscope;

            return (
              <Card
                key={area.id}
                className="group flex flex-col justify-between border-slate-200/80 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#6EC1D6] hover:shadow-[0_14px_34px_-14px_rgba(12,110,133,0.16)]"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F1F7F9] text-[#0C6E85] transition-colors group-hover:bg-[#0C6E85] group-hover:text-white">
                      <Icon className="size-6" aria-hidden="true" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9E7] px-3 py-1 text-xs font-semibold text-slate-800 ring-1 ring-[#FFC107]/40">
                      <span className="size-1.5 rounded-full bg-[#FFC107]" aria-hidden="true" />
                      {area.peso}
                    </span>
                  </div>

                  <CardTitle className="mt-4 text-lg font-bold text-slate-900">
                    {area.titulo}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-slate-600">
                    {area.resumo}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-1 pb-3">
                  <div className="flex items-center gap-2 rounded-xl bg-[#F4FAFC] px-3 py-2 text-xs font-medium text-[#0C6E85]">
                    <CheckCircle2 className="size-4 shrink-0 text-[#1095B0]" aria-hidden="true" />
                    <span>{area.destaque}</span>
                  </div>
                </CardContent>

                <CardFooter className="border-t border-slate-100 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveArea(area)}
                    className="h-11 w-full cursor-pointer justify-between rounded-xl border-slate-200 bg-white px-4 text-sm font-semibold text-[#0C6E85] hover:border-[#6EC1D6] hover:bg-[#F4FAFC] hover:text-[#0C6E85]"
                  >
                    <span>Ver tópicos cobrados</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Modal acessível com detalhamento da disciplina */}
      <Dialog open={Boolean(activeArea)} onOpenChange={(open) => !open && setActiveArea(null)}>
        <DialogContent className="max-w-lg border-slate-200/80 bg-white p-6 sm:p-7">
          {activeArea && (
            <>
              <DialogHeader className="mb-3">
                <div className="mb-2 flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#F1F7F9] text-[#0C6E85]">
                    <ActiveIcon className="size-5" aria-hidden="true" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9E7] px-3 py-1 text-xs font-semibold text-slate-800 ring-1 ring-[#FFC107]/40">
                    <span className="size-1.5 rounded-full bg-[#FFC107]" aria-hidden="true" />
                    {activeArea.peso} · {activeArea.destaque}
                  </span>
                </div>
                <DialogTitle className="text-xl font-bold text-slate-900">
                  {activeArea.titulo}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-slate-600">
                  {activeArea.resumo}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <h4 className="m-0 text-xs font-semibold tracking-wider text-[#1095B0] uppercase">
                    Principais conteúdos no diagnóstico
                  </h4>
                  <ul className="mt-2.5 space-y-2 p-0 list-none">
                    {activeArea.topicos.map((topico) => (
                      <li
                        key={topico}
                        className="flex items-start gap-2.5 text-sm text-slate-800"
                      >
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-[#1095B0]"
                          aria-hidden="true"
                        />
                        <span>{topico}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#FFC107]/40 bg-[#FEF9E7]/70 p-4">
                  <p className="m-0 flex items-center gap-2 text-xs font-bold text-slate-900 uppercase">
                    <Lightbulb className="size-4 text-[#b45309]" aria-hidden="true" />
                    Dica de prova
                  </p>
                  <p className="mt-1.5 mb-0 text-sm leading-relaxed text-slate-700">
                    {activeArea.dica}
                  </p>
                </div>
              </div>

              <DialogFooter className="mt-6 gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveArea(null)}
                  className="h-11 cursor-pointer rounded-full border-slate-200 px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Fechar
                </Button>
                <Button
                  render={<Link to="/simulados" />}
                  nativeButton={false}
                  className="h-11 rounded-full bg-[#0C6E85] px-6 text-sm font-semibold text-white! no-underline! hover:bg-[#09586b]"
                >
                  Fazer simulado agora
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
