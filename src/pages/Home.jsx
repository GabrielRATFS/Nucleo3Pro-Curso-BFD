import HeroSection from '@/components/home/HeroSection';
import HowItWorksSection from '@/components/home/HowItWorksSection';
import HealthAreasSection from '@/components/home/HealthAreasSection';
import DifferentialsSection from '@/components/home/DifferentialsSection';
import CtaSection from '@/components/home/CtaSection';

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[var(--texto)]">
      <a
        href="#como-funciona"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--amarelo)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-slate-950 focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      <HeroSection />
      <HowItWorksSection />
      <HealthAreasSection />
      <DifferentialsSection />
      <CtaSection />
    </div>
  );
}
