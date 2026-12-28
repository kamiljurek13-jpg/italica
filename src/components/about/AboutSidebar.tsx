import { NavLink } from 'react-router-dom';
import { useLanguage } from "@/context/LanguageContext";

const aboutPages = [
  { name: { pl: 'Nasza historia', en: 'Our story' }, path: '/about/our-story' },
  { name: { pl: 'Zrównoważony rozwój', en: 'Sustainability' }, path: '/about/sustainability' },
  { name: { pl: 'Tabela rozmiarów', en: 'Size guide' }, path: '/about/size-guide' },
  { name: { pl: 'Obsługa klienta', en: 'Customer care' }, path: '/about/customer-care' },
  { name: { pl: 'Znajdź salon', en: 'Find a store' }, path: '/about/store-locator' }
];

const AboutSidebar = () => {
  const { t } = useLanguage();
  return (
    <aside className="hidden md:block w-64 sticky top-32 h-fit px-6">
      <nav className="space-y-1">
        <h3 className="text-lg font-light text-foreground mb-6">{t("O nas", "About us")}</h3>
        {aboutPages.map((page) => (
          <NavLink
            key={page.path}
            to={page.path}
            className={({ isActive }) =>
              `block py-2 text-sm font-light transition-all ${
                isActive
                  ? 'text-primary underline decoration-2 underline-offset-4'
                  : 'text-muted-foreground hover:text-foreground hover:underline hover:decoration-1 hover:underline-offset-4'
              }`
            }
          >
            {t(page.name.pl, page.name.en)}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default AboutSidebar;