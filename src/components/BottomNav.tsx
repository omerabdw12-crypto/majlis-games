import { BookOpen, Globe, LayoutGrid, Store, Trophy } from 'lucide-react';
import type { NavTab } from '../types/games';
import { sfx } from '../utils/sound';

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  hasActiveRoom?: boolean;
}

export function BottomNav({ activeTab, onChange, hasActiveRoom }: BottomNavProps) {
  const items: { id: NavTab; label: string; title?: string; icon: typeof LayoutGrid }[] = [
    { id: 'games', label: 'الألعاب', icon: LayoutGrid },
    { id: 'online', label: 'أونلاين', icon: Globe },
    { id: 'shop', label: 'المتجر', icon: Store },
    { id: 'stats', label: 'السجل', icon: Trophy },
    { id: 'about', label: 'تراثنا', title: 'تراثنا والإعدادات', icon: BookOpen },
  ];

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#071E15]/95 backdrop-blur-md border-t border-[#D4AF37]/20 pb-safe"
    >
      <div className="mx-auto grid h-16 max-w-2xl grid-cols-5 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (activeTab !== item.id) sfx.tap();
                onChange(item.id);
              }}
              aria-label={item.title ?? item.label}
              title={item.title ?? item.label}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${
                active
                  ? 'text-[#E8CA68]'
                  : 'text-[#9DB2A6] hover:text-[#F5EFE0]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 1.9} />
                {item.id === 'online' && hasActiveRoom && (
                  <span
                    className="absolute -top-0.5 -left-1 h-2 w-2 rounded-full bg-[#34D399]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <span className={`text-[11px] leading-none whitespace-nowrap ${active ? 'font-bold' : 'font-semibold'}`}>
                {item.label}
              </span>
              {active && (
                <span className="absolute bottom-1 h-0.5 w-6 rounded-full bg-[#D4AF37]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
