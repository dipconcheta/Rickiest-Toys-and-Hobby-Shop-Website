import { useState } from 'react';
import { Gift, Home, MapPin, ShoppingBag } from 'lucide-react';
import { AmbientHobbyBackdrop } from './components/AmbientHobbyBackdrop';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { IntroSection } from './components/IntroSection';
import { GachaSection } from './components/GachaSection';
import { EventRadarSection } from './components/EventRadarSection';
import { CatalogSection } from './components/CatalogSection';
import { StoreContactFooter } from './components/StoreContactFooter';
import { sfx } from './utils/sfx';

const TABS = [
  { id: 'intro', label: 'Beranda', icon: Home },
  { id: 'gacha', label: 'Blind Box', icon: Gift },
  { id: 'radar', label: 'Pameran', icon: MapPin },
  { id: 'catalog', label: 'Katalog', icon: ShoppingBag },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('intro');
  const [catalogCategory, setCatalogCategory] = useState('all');

  const handleTabChange = (tabId, categorySlug) => {
    if (tabId !== activeTab || categorySlug) {
      sfx.playTabSwitch();
    }
    if (categorySlug) {
      setCatalogCategory(categorySlug);
    }
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F7F6F4] text-zinc-950">
      <AmbientHobbyBackdrop />

      <Header tabs={TABS} activeTab={activeTab} onTabChange={handleTabChange} />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div key={`${activeTab}-${catalogCategory}`} className="animate-view-enter">
          {activeTab === 'intro' && <IntroSection onNavigate={handleTabChange} />}
          {activeTab === 'gacha' && (
            <GachaSection onNavigateCatalog={() => handleTabChange('catalog', 'blind-box')} />
          )}
          {activeTab === 'radar' && <EventRadarSection />}
          {activeTab === 'catalog' && <CatalogSection initialCategory={catalogCategory} />}
        </div>
      </main>

      <StoreContactFooter />
      <MobileBottomNav tabs={TABS} activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
}
