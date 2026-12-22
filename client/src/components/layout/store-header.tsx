import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import CFlex from '../ui/flex';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSidebar } from '../ui/sidebar';
import { Headphones, Heart, Home, LayoutGrid, Search, X, Truck } from 'lucide-react';
import { useTheme } from '@/providers/theme-provider';
import Cart from '../cart/cart';
import ProfileSection from '../common/profile-section';
import { useGetProducts } from '@/api/products/get';
import type { TGetProducts } from '@/types';
import { useLocation, useNavigate } from 'react-router-dom';
import Logo from '../common/logo'; // adjust the path to where your Logo component lives
import { API_URL } from '@/constants';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '../ui/input';

const BAR_H = 36;

const useAnnounceOffset = () => {
    useEffect(() => {
        const root = document.documentElement;
        const update = () =>
            root.style.setProperty('--announce-offset', `${Math.max(0, BAR_H - window.scrollY)}px`);
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => {
            window.removeEventListener('scroll', update);
            root.style.removeProperty('--announce-offset');
        };
    }, []);
};

const AnnouncementBar = () =>
    createPortal(
        <div className="absolute left-0 right-0 top-0 z-[100] flex h-9 items-center justify-center gap-2 bg-gradient-to-r from-primary via-primary/90 to-primary px-4 text-xs font-medium text-primary-foreground sm:text-sm">
            <Truck className="h-4 w-4 shrink-0" />
            <span>
                <span className="font-bold">უფასო მიწოდება</span>
                <span className="hidden sm:inline"> ყველა შეკვეთაზე · სწრაფი გაფორმება</span>
            </span>
        </div>,
        document.body
    );

/* ---------- mobile bottom navigation ---------- */

type NavTab = {
    id: string;
    label: string;
    icon: React.ElementType;
    active: boolean;
    onClick: () => void;
};

const MobileBottomNav = ({ tabs, dark }: { tabs: NavTab[]; dark: boolean }) =>
    createPortal(
        <nav
            aria-label="მთავარი ნავიგაცია"
            className="fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)]"
            style={{ backgroundColor: dark ? '#121212' : '#ffffff' }}
        >
            <ul className="mx-auto flex h-16 max-w-md items-stretch">
                {tabs.map(({ id, label, icon: Icon, active, onClick }) => (
                    <li key={id} className="flex-1">
                        <button
                            type="button"
                            onClick={onClick}
                            aria-current={active ? 'page' : undefined}
                            className={`relative flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                                active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {active && (
                                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
                            )}
                            <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                            <span>{label}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </nav>,
        document.body
    );

/* ---------- search results dropdown (was duplicated for desktop + mobile) ---------- */

const SearchResults = ({
    isLoading,
    products,
    dark,
    onPick,
}: {
    isLoading: boolean;
    products: TGetProducts[];
    dark: boolean;
    onPick: (p: TGetProducts) => void;
}) => (
    <div
        className="absolute top-full left-0 right-0 mt-2 border rounded-lg shadow-lg overflow-hidden z-50"
        style={{ backgroundColor: dark ? '#1e1e1e' : '#ffffff' }}
    >
        {isLoading ? (
            <div className="px-4 py-6 text-center text-sm text-gray-500">იტვირთება...</div>
        ) : products.length > 0 ? (
            <div className="max-h-96 overflow-y-auto">
                {products.map((product) => (
                    <div
                        key={product.uid}
                        onMouseDown={() => onPick(product)}
                        className="px-4 py-3 w-full hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer flex items-center gap-3 border-b last:border-b-0"
                    >
                        {product.image ? (
                            <img
                                src={`${API_URL}${product.image}`}
                                alt={product.name}
                                className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                            />
                        ) : (
                            <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0" />
                        )}
                        <div className="flex-1">
                            <div className="text-sm font-medium">{product.name}</div>
                            <div className="text-xs text-gray-500">{product.category.name}</div>
                        </div>
                        <div className="text-sm font-semibold text-blue-600">{product.price}₾</div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="px-4 py-6 text-center text-sm text-gray-500">
                პროდუქტი ვერ მოიძებნა
            </div>
        )}
    </div>
);

/* ---------- header ---------- */

const StoreHeader = () => {
    useAnnounceOffset();
    const navigate = useNavigate();
    const { pathname, search } = useLocation();
    const isMobile = useIsMobile();
    const { toggleSidebar, openMobile } = useSidebar();
    const { theme } = useTheme();
    const dark = theme === 'dark';
    const [searchValue, setSearchValue] = useState('');
    const [showResults, setShowResults] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false); // mobile search sheet
    const { data: products, isLoading } = useGetProducts();

    // Keep page content from hiding behind the fixed bottom bar on mobile
    useEffect(() => {
        if (!isMobile) return;
        const prev = document.body.style.paddingBottom;
        document.body.style.paddingBottom = 'calc(4rem + env(safe-area-inset-bottom))';
        return () => {
            document.body.style.paddingBottom = prev;
        };
    }, [isMobile]);

    const filteredProducts =
        searchValue && products
            ? products.filter((product) =>
                  product.name.toLowerCase().includes(searchValue.toLowerCase())
              )
            : [];

    const handleClearSearch = () => {
        setSearchValue('');
        setShowResults(false);
    };

    const handleProductClick = (product: TGetProducts) => {
        const pLink = product.name.toLowerCase().trim().replace(/\s+/g, '-');
        navigate(`/product/${pLink}/${product.uid}`);
        setSearchValue('');
        setShowResults(false);
        setSearchOpen(false);
    };

    const results = showResults && searchValue && (
        <SearchResults
            isLoading={isLoading}
            products={filteredProducts}
            dark={dark}
            onPick={handleProductClick}
        />
    );

    /* Bottom bar tabs. Change labels, icons and routes here. */
    const tabs: NavTab[] = [
        {
            id: 'home',
            label: 'მთავარი',
            icon: Home,
            active: pathname === '/',
            onClick: () => navigate('/'),
        },
        {
            id: 'menu',
            label: 'მენიუ',
            icon: LayoutGrid,
            active: !!openMobile,
            onClick: () => toggleSidebar(),
        },
        {
            id: 'search',
            label: 'ძებნა',
            icon: Search,
            active: searchOpen,
            onClick: () => setSearchOpen(true),
        },
        {
            id: 'wishlist',
            label: 'სურვილები',
            icon: Heart,
            active: pathname === '/profile' && search.includes('activeTab=wishlist'),
            onClick: () => navigate('/profile?activeTab=wishlist'),
        },
    ];

    return (
        <>
            <AnnouncementBar />
            {/* In-flow spacer: pushes the page content down by the bar's height */}
            <div className="h-9" aria-hidden />

            {/* top follows the bar: 36px at page top, 0 after scrolling */}
            <div
                className="fixed right-0 w-full z-50 md:pl-[275px] px-5 h-[73.5px] border-b flex items-center justify-between"
                style={{
                    backgroundColor: dark ? '#121212' : '#ffffff',
                    top: 'var(--announce-offset, 36px)',
                }}
            >
                {/* logo on mobile (the menu button moved to the bottom bar); empty spacer on desktop */}
                {isMobile ? <Logo className="h-10 w-auto" /> : <div />}

                <div className="relative flex-1 max-w-2xl">
                    {isMobile ? null : (
                        <div
                            className="relative flex items-center border rounded-lg"
                            style={{ backgroundColor: dark ? '#1e1e1e' : '#f8f9fa' }}
                        >
                            <Search className="absolute left-3 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchValue}
                                onChange={(e) => {
                                    setSearchValue(e.target.value);
                                    setShowResults(e.target.value.length > 0);
                                }}
                                onFocus={() => searchValue && setShowResults(true)}
                                onBlur={() => setTimeout(() => setShowResults(false), 200)}
                                placeholder="პროდუქტების ძებნა..."
                                className="w-full pl-10 pr-10 py-2.5 bg-transparent outline-none text-sm"
                                style={{ color: dark ? '#ffffff' : '#1f2937' }}
                            />
                            {searchValue && (
                                <button
                                    onClick={handleClearSearch}
                                    className="absolute right-3 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                                >
                                    <X className="w-4 h-4 text-gray-400" />
                                </button>
                            )}
                        </div>
                    )}

                    {!isMobile && results}
                </div>

                <CFlex align="center" gap="15px">
                    {isMobile && (
                        // Opened from the "ძებნა" tab in the bottom bar
                        <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
                            <SheetContent className="pt-7" side="left">
                                <SheetHeader>
                                    <SheetTitle>
                                        <div className="relative mb-2">
                                            <Search className="absolute left-2 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
                                            <Input
                                                value={searchValue}
                                                onChange={(e) => {
                                                    setSearchValue(e.target.value);
                                                    setShowResults(e.target.value.length > 0);
                                                }}
                                                onFocus={() => searchValue && setShowResults(true)}
                                                onBlur={() =>
                                                    setTimeout(() => setShowResults(false), 200)
                                                }
                                                placeholder="პროდუქტების ძებნა..."
                                                className="h-9 pl-8 text-sm"
                                            />
                                            {searchValue && (
                                                <button
                                                    onClick={handleClearSearch}
                                                    className="absolute right-3 top-2 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                                                >
                                                    <X className="w-4 h-4 text-gray-400" />
                                                </button>
                                            )}
                                            {results}
                                        </div>
                                    </SheetTitle>
                                </SheetHeader>
                            </SheetContent>
                        </Sheet>
                    )}

                    {isMobile ? null : (
                        <CFlex align="center" gap="10px">
                            <Headphones className="w-7 h-7" strokeWidth={1.5} />
                            <div className="flex flex-col gap-y-1">
                                <span className="text-xs text-gray-500">მხარდაჭერა</span>
                                <a
                                    href="tel:599093209"
                                    className="text-sm font-semibold text-[#006FEAFF] hover:underline leading-tight"
                                >
                                    571 13 48 44
                                </a>
                            </div>
                        </CFlex>
                    )}

                    <ProfileSection />
                    <Cart />
                </CFlex>
            </div>

            {isMobile && <MobileBottomNav tabs={tabs} dark={dark} />}
        </>
    );
};

export default StoreHeader;