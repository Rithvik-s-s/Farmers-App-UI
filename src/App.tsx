import { WeatherDashboard } from "./components/weather-dashboard";
import { CropPrices } from "./components/crop-prices";
import { AIChat } from "./components/ai-chat";
import { ToolRental } from "./components/tool-rental";
import { CommunityChat } from "./components/community-chat";
import { HomeDashboard } from "./components/home-dashboard";
import { LanguageProvider, useLanguage } from "./components/language-context";
import { VoiceServiceProvider, useVoiceService } from "./components/voice-service";
import { LanguageSelector } from "./components/language-selector";
import { VoiceControls } from "./components/voice-controls";
import { useState } from "react";
import { 
  Home, 
  CloudRain, 
  TrendingUp, 
  MessageCircle,
  Wrench,
  Users
} from "lucide-react";

type ActiveSection = "home" | "weather" | "prices" | "ai" | "tools" | "community";

function AppContent() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("home");
  const { t } = useLanguage();
  const { isSupported: voiceSupported } = useVoiceService();

  // Voice navigation commands
  const handleVoiceNavigation = (command: string) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('home') || lowerCommand.includes('होम') || lowerCommand.includes('హోమ్')) {
      setActiveSection('home');
    } else if (lowerCommand.includes('weather') || lowerCommand.includes('मौसम') || lowerCommand.includes('వాతావరణం')) {
      setActiveSection('weather');
    } else if (lowerCommand.includes('price') || lowerCommand.includes('दाम') || lowerCommand.includes('ధరలు') || lowerCommand.includes('market')) {
      setActiveSection('prices');
    } else if (lowerCommand.includes('ai') || lowerCommand.includes('assistant') || lowerCommand.includes('सहायक') || lowerCommand.includes('సహాయకుడు') || lowerCommand.includes('chat')) {
      setActiveSection('ai');
    } else if (lowerCommand.includes('tool') || lowerCommand.includes('equipment') || lowerCommand.includes('rental') || lowerCommand.includes('उपకरण') || lowerCommand.includes('ఉపకరణ')) {
      setActiveSection('tools');
    } else if (lowerCommand.includes('community') || lowerCommand.includes('समुदाय') || lowerCommand.includes('సముదాయం')) {
      setActiveSection('community');
    }
  };

  const navigationItems = [
    { 
      id: "home" as const, 
      label: t("nav.home"), 
      icon: Home, 
      component: <HomeDashboard onNavigate={setActiveSection} />
    },
    { 
      id: "weather" as const, 
      label: t("nav.weather"), 
      icon: CloudRain, 
      component: <WeatherDashboard />
    },
    { 
      id: "prices" as const, 
      label: t("nav.prices"), 
      icon: TrendingUp, 
      component: <CropPrices />
    },
    { 
      id: "ai" as const, 
      label: t("nav.ai"), 
      icon: MessageCircle, 
      component: <AIChat />
    },
    { 
      id: "tools" as const, 
      label: t("nav.tools"), 
      icon: Wrench, 
      component: <ToolRental />
    },
    { 
      id: "community" as const, 
      label: t("nav.community"), 
      icon: Users, 
      component: <CommunityChat />
    }
  ];

  const currentItem = navigationItems.find(item => item.id === activeSection);

  return (
    <div className="min-h-screen bg-orange-50">
      {/* Top Bar with Language Selector and Voice Navigation */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-green-200 shadow-sm">
        <LanguageSelector />
        {voiceSupported && (
          <div className="flex items-center gap-2">
            <VoiceControls 
              onVoiceInput={handleVoiceNavigation}
              showListening={true}
              showSpeaking={false}
              size="sm"
            />
            <span className="text-xs text-muted-foreground hidden sm:block">
              {t('voice.sayCommand')}
            </span>
          </div>
        )}
      </div>
      
      {/* Main Content */}
      <div className={`${navigationItems.length > 5 ? 'pb-24' : 'pb-20'}`}>
        {currentItem?.component}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-green-200 shadow-lg">
        <div className={`grid h-16 ${navigationItems.length <= 5 ? 'grid-cols-5' : 'grid-cols-3 grid-rows-2 h-20'}`}>
          {navigationItems.map((item, index) => {
            const IconComponent = item.icon;
            const isActive = activeSection === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                  navigationItems.length > 5 && index >= 3 ? 'text-xs' : ''
                } ${
                  isActive 
                    ? "text-green-600 bg-green-50" 
                    : "text-gray-600 hover:text-green-600 hover:bg-green-50"
                }`}
              >
                <IconComponent className={`${navigationItems.length > 5 ? 'h-3 w-3' : 'h-4 w-4'} ${isActive ? "text-green-600" : ""}`} />
                <span className={`${navigationItems.length > 5 ? 'text-xs' : 'text-xs'} ${isActive ? "font-medium" : ""}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <VoiceServiceProvider>
        <AppContent />
      </VoiceServiceProvider>
    </LanguageProvider>
  );
}