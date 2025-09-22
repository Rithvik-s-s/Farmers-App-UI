import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Settings, Languages, Check } from "lucide-react";
import { useLanguage } from "./language-context";

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();

  const languages = [
    { code: 'en' as const, name: 'English', nativeName: 'English' },
    { code: 'hi' as const, name: 'Hindi', nativeName: 'हिंदी' },
    { code: 'te' as const, name: 'Telugu', nativeName: 'తెలుగు' }
  ];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="fixed top-4 right-4 z-50 bg-white/90 backdrop-blur-sm shadow-sm">
          <Settings className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            {t('common.settings')}
          </SheetTitle>
          <SheetDescription>
            Configure your language preferences and app settings
          </SheetDescription>
        </SheetHeader>
        
        <div className="mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Languages className="h-4 w-4" />
                {t('common.language')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {languages.map((lang) => (
                  <Button
                    key={lang.code}
                    variant={language === lang.code ? "default" : "outline"}
                    onClick={() => setLanguage(lang.code)}
                    className="w-full justify-between"
                  >
                    <span>{lang.nativeName}</span>
                    {language === lang.code && <Check className="h-4 w-4" />}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </SheetContent>
    </Sheet>
  );
}