import { useState } from 'react';
import { EducationalGuide } from './components/EducationalGuide';
import { EligibilityTriage } from './components/EligibilityTriage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Simulator } from './components/Simulator';
import { TaxMethodologySection } from './components/TaxMethodologySection';
import type { ActivityProfileId, MeiLimitPreset } from './config/taxConfig';

export function App() {
  const [activityId, setActivityId] = useState<ActivityProfileId>('saude');
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(12000);
  const [meiPreset, setMeiPreset] = useState<MeiLimitPreset>('projecao_2027');

  const handleApplyFromTriage = (
    nextActivity: ActivityProfileId,
    nextMonthlyRevenue: number,
  ) => {
    setActivityId(nextActivity);
    setMonthlyRevenue(nextMonthlyRevenue > 0 ? nextMonthlyRevenue : 8000);
    const el = document.getElementById('simulador');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cinza-0 text-cinza-900">
      <Header />
      <main className="flex-1">
        <EducationalGuide />
        <EligibilityTriage
          meiPreset={meiPreset}
          onApplyToSimulator={handleApplyFromTriage}
        />
        <Simulator
          activityId={activityId}
          onChangeActivityId={setActivityId}
          monthlyRevenue={monthlyRevenue}
          onChangeMonthlyRevenue={setMonthlyRevenue}
          meiPreset={meiPreset}
          onChangeMeiPreset={setMeiPreset}
        />
        <TaxMethodologySection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
