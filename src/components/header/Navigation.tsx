import { X, Gift } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import ShoppingBag from "./ShoppingBag";
import LanguageSwitch from "@/components/LanguageSwitch";
import { useCart } from "@/context/CartContext";
import { useSemanticSearch } from "@/hooks/useSemanticSearch";
import {
  trackNavigationMenuOpened,
  trackNavigationCategoryClicked,
  trackSearchOpened,
  trackSearchQueryEntered,
  trackSearchPopularClicked,
} from "@/lib/amplitude";
import { useLanguage } from "@/context/LanguageContext";
import { categoryLabel } from "@/lib/categories";

const Navigation = () => {
  const { t, lang } = useLanguage();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [offCanvasType, setOffCanvasType] = useState<'favorites' | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShoppingBagOpen, setIsShoppingBagOpen] = useState(false);

  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: semanticResults = [], isLoading: isSearching } = useSemanticSearch(debouncedQuery);

  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (searchQuery.trim().length < 2) return;
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      trackSearchQueryEntered(searchQuery.trim(), semanticResults.length);
    }, 600);
    return () => { if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current); };
  }, [searchQuery, semanticResults.length]);

  const popularSearches = [
    "Biustonosze",
    "Majtki",
    "Zestawy",
    "Piżamy"
  ];

  const navItems = [
    {
      name: t("Produkty", "Products"),
      href: "/category/all",
      submenuItems: [
        "Biustonosze",
        "Majtki",
        "Zestawy",
        "Piżamy"
      ],
      images: [
        { src: "/rings-collection.png", alt: "Kolekcja Koronkowa", label: t("Koronka", "Lace") },
        { src: "/earrings-collection.png", alt: "Kolekcja Satynowa", label: t("Satyna", "Satin") }
      ]
    },
  ];

  return (
    <nav 
      className="relative" 
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)'
      }}
    >
      <div className="flex items-center justify-between h-16 px-3 sm:px-6">
        {/* Mobile hamburger button */}
        <button
          className="lg:hidden p-2 mt-0.5 text-nav-foreground hover:text-nav-hover transition-colors duration-200"
          onClick={() => {
            const opening = !isMobileMenuOpen;
            setIsMobileMenuOpen(opening);
            trackNavigationMenuOpened(opening ? 'open' : 'close');
          }}
          aria-label={t("Otwórz menu", "Open menu")}
        >
          <div className="w-5 h-5 relative">
            <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 ${
              isMobileMenuOpen ? 'rotate-45 top-2.5' : 'top-1.5'
            }`}></span>
            <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 top-2.5 ${
              isMobileMenuOpen ? 'opacity-0' : 'opacity-100'
            }`}></span>
            <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 ${
              isMobileMenuOpen ? '-rotate-45 top-2.5' : 'top-3.5'
            }`}></span>
          </div>
        </button>

        <LanguageSwitch className="lg:hidden mr-auto" />

        {/* Left navigation */}
        <div className="hidden lg:flex space-x-8">
          {navItems.map((item) => (
            <div
              key={item.name}
              className="relative"
              onMouseEnter={() => setActiveDropdown(item.name)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                to={item.href}
                className="text-nav-foreground hover:text-nav-hover transition-colors duration-200 text-sm font-light py-6 block"
              >
                {item.name}
              </Link>
            </div>
          ))}
        </div>

        {/* Center logo */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <Link to="/" className="block">
            <span className="text-lg tracking-[0.2em] sm:text-xl sm:tracking-[0.3em] font-light text-foreground">ITALICA</span>
          </Link>
        </div>

        {/* Right icons */}
        <div className="flex items-center sm:space-x-2">
          <LanguageSwitch className="hidden lg:block" />
          <button
            className="p-1.5 sm:p-2 text-nav-foreground hover:text-nav-hover transition-colors duration-200"
            aria-label={t("Szukaj", "Search")}
            onClick={() => {
              const opening = !isSearchOpen;
              setIsSearchOpen(opening);
              setSearchQuery("");
              if (opening) {
                trackSearchOpened();
              }
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </button>
          <Link
            to="/gift-helper"
            className="p-1.5 sm:p-2 text-nav-foreground hover:text-nav-hover transition-colors duration-200"
            aria-label={t("Doradca prezentów", "Gift advisor")}
          >
            <Gift className="w-5 h-5" />
          </Link>
          <button 
            className="hidden lg:block p-2 text-nav-foreground hover:text-nav-hover transition-colors duration-200"
            aria-label={t("Ulubione", "Favourites")}
            onClick={() => setOffCanvasType('favorites')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
          </button>
          <button 
            className="p-1.5 sm:p-2 text-nav-foreground hover:text-nav-hover transition-colors duration-200 relative"
            aria-label={t("Koszyk", "Shopping bag")}
            onClick={() => setIsShoppingBagOpen(true)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[30%] text-[0.5rem] font-semibold text-black pointer-events-none">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Full width dropdown */}
      {activeDropdown && (
        <div 
          className="absolute top-full left-0 right-0 bg-nav border-b border-border z-50"
          onMouseEnter={() => setActiveDropdown(activeDropdown)}
          onMouseLeave={() => setActiveDropdown(null)}
        >
          <div className="px-6 py-8">
            <ul className="space-y-2">
              {navItems
                .find(item => item.name === activeDropdown)
                ?.submenuItems.map((subItem, index) => (
                  <li key={index}>
                    <Link
                      to={activeDropdown === "About" ? `/about/${subItem.toLowerCase().replace(/\s+/g, '-')}` : `/category/${subItem.toLowerCase()}`}
                      className="text-nav-foreground hover:text-nav-hover transition-colors duration-200 text-sm font-light block py-2"
                      onClick={() => trackNavigationCategoryClicked(subItem, 'desktop_dropdown')}
                    >
                      {categoryLabel(subItem, lang)}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}

      {/* Search overlay */}
      {isSearchOpen && (
        <div className="absolute top-full left-0 right-0 bg-nav border-b border-border z-50">
          <div className="px-6 py-8">
            <div className="max-w-2xl mx-auto">
              <div className="relative mb-8">
                <div className="flex items-center border-b border-border pb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-nav-foreground mr-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                  <input
                    type="text"
                    placeholder={t("Szukaj produktów...", "Search products...")}
                    className="flex-1 bg-transparent text-nav-foreground placeholder:text-nav-foreground/60 outline-none text-lg"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="p-1 text-nav-foreground/60 hover:text-nav-foreground">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {semanticResults.length > 0 ? (
                <div>
                  <h3 className="text-nav-foreground text-sm font-light mb-4">{t("Wyniki", "Results")} ({semanticResults.length})</h3>
                  <ul className="space-y-1">
                    {semanticResults.map((product) => (
                      <li key={product.id}>
                        <Link
                          to={`/product/${product.id}`}
                          className="flex items-center justify-between py-2 text-sm font-light text-nav-foreground hover:text-nav-hover transition-colors"
                          onClick={() => { setIsSearchOpen(false); setSearchQuery(""); }}
                        >
                          <span>{product.name}</span>
                          <span className="text-nav-foreground/50 capitalize">{categoryLabel(product.category, lang)} — {product.price} zł</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : isSearching ? (
                <p className="text-sm font-light text-nav-foreground/60">{t("Wyszukuję...", "Searching...")}</p>
              ) : debouncedQuery.trim().length >= 3 ? (
                <p className="text-sm font-light text-nav-foreground/60">{t("Brak wyników dla", "No results for")} „{debouncedQuery}"</p>
              ) : (
                <div>
                  <h3 className="text-nav-foreground text-sm font-light mb-4">{t("Popularne wyszukiwania", "Popular searches")}</h3>
                  <div className="flex flex-wrap gap-3">
                    {popularSearches.map((search, index) => (
                      <button
                        key={index}
                        className="text-nav-foreground hover:text-nav-hover text-sm font-light py-2 px-4 border border-border rounded-full transition-colors duration-200 hover:border-nav-hover"
                        onClick={() => { trackSearchPopularClicked(search); navigate(`/category/${search.toLowerCase()}`); setIsSearchOpen(false); setSearchQuery(""); }}
                      >
                        {categoryLabel(search, lang)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile navigation menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-nav border-b border-border z-50">
          <div className="px-6 py-8">
            <div className="space-y-6">
              {navItems.map((item) => (
                <div key={item.name}>
                  <Link
                    to={item.href}
                    className="text-nav-foreground hover:text-nav-hover transition-colors duration-200 text-lg font-light block py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                   <div className="mt-3 pl-4 space-y-2">
                     {item.submenuItems.map((subItem, subIndex) => (
                       <Link
                         key={subIndex}
                         to={item.name === "About" ? `/about/${subItem.toLowerCase().replace(/\s+/g, '-')}` : `/category/${subItem.toLowerCase()}`}
                         className="text-nav-foreground/70 hover:text-nav-hover text-sm font-light block py-1"
                         onClick={() => { setIsMobileMenuOpen(false); trackNavigationCategoryClicked(subItem, 'mobile_menu'); }}
                       >
                         {categoryLabel(subItem, lang)}
                       </Link>
                     ))}
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Shopping Bag Component */}
      <ShoppingBag 
        isOpen={isShoppingBagOpen}
        onClose={() => setIsShoppingBagOpen(false)}
        onViewFavorites={() => {
          setIsShoppingBagOpen(false);
          setOffCanvasType('favorites');
        }}
      />
      
      {/* Favorites Off-canvas overlay */}
      {offCanvasType === 'favorites' && (
        <div className="fixed inset-0 z-50 h-screen">
          <div 
            className="absolute inset-0 bg-black/50 h-screen"
            onClick={() => setOffCanvasType(null)}
          />
          <div className="absolute right-0 top-0 h-screen w-96 bg-background border-l border-border animate-slide-in-right flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-light text-foreground">{t("Twoje ulubione", "Your favourites")}</h2>
              <button
                onClick={() => setOffCanvasType(null)}
                className="p-2 text-foreground hover:text-muted-foreground transition-colors"
                aria-label={t("Zamknij", "Close")}
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <p className="text-muted-foreground text-sm mb-6">
                {t("Nie masz jeszcze żadnych ulubionych. Przeglądaj kolekcję i klikaj serce, żeby zapisywać wybrane produkty.", "You don't have any favourites yet. Browse the collection and tap the heart to save the pieces you like.")}
              </p>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
