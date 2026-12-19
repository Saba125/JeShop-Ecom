import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, Tag } from 'lucide-react';
import clsx from 'clsx';
import { useGetBrands } from '@/api/brands/get_';
import { Input } from '@/components/ui/input';
import { API_URL } from '@/constants';

// Loose shape: adjust to your real brand type if you have one.
type Brand = {
    uid: number | string;
    name: string;
    image?: string | null;
    logo?: string | null;
    products_count?: number;
};

const MONOGRAM_COLORS = [
    'bg-blue-600',
    'bg-violet-600',
    'bg-emerald-600',
    'bg-rose-600',
    'bg-amber-600',
    'bg-cyan-600',
    'bg-indigo-600',
    'bg-pink-600',
];

const BrandLogo = ({ brand }: { brand: Brand }) => {
    const src = brand.image || brand.logo;
    if (src) {
        return (
            <img
                src={`${API_URL}${src}`}
                alt={brand.name}
                loading="lazy"
                className="max-h-full max-w-full object-contain"
            />
        );
    }
    // No logo uploaded: show a colored monogram instead of an empty box
    const color = MONOGRAM_COLORS[brand.name.charCodeAt(0) % MONOGRAM_COLORS.length];
    return (
        <div
            className={clsx(
                'flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-sm',
                color
            )}
        >
            {brand.name.charAt(0).toUpperCase()}
        </div>
    );
};

const BrandsPage = () => {
    const { data, isLoading } = useGetBrands();
    const [query, setQuery] = useState('');

    const brands: Brand[] = useMemo(
        () => (Array.isArray(data) ? data : ((data as any)?.data ?? [])),
        [data]
    );

    // filter by search, then group alphabetically
    const groups = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filtered = brands
            .filter((b) => b.name.toLowerCase().includes(q))
            .sort((a, b) => a.name.localeCompare(b.name));
        const map = new Map<string, Brand[]>();
        filtered.forEach((b) => {
            const letter = b.name.charAt(0).toUpperCase();
            map.set(letter, [...(map.get(letter) ?? []), b]);
        });
        return Array.from(map.entries());
    }, [brands, query]);

    const jumpTo = (letter: string) =>
        document
            .getElementById(`brand-${letter}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    return (
        <div className="mx-auto w-full max-w-[1600px] px-6 py-8">
            {/* Hero */}
            <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/70 px-8 py-10 text-primary-foreground md:px-12 md:py-14">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-white/10" />
                <div className="relative max-w-xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                        <Tag className="h-3.5 w-3.5" />
                        {brands.length > 0 ? `${brands.length} ბრენდი` : 'ბრენდები'}
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight md:text-4xl">ბრენდები</h1>
                    <p className="mt-2 text-sm text-primary-foreground/80 md:text-base">
                        აირჩიე შენი საყვარელი ბრენდი და ნახე მისი ყველა პროდუქტი ერთ სივრცეში.
                    </p>

                    <div className="relative mt-6">
                        <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="მოძებნე ბრენდი..."
                            className="h-12 rounded-xl border-0 bg-background pl-12 text-base text-foreground shadow-lg"
                        />
                    </div>
                </div>
            </div>

            {/* Loading */}
            {isLoading && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="h-44 animate-pulse rounded-2xl bg-muted" />
                    ))}
                </div>
            )}

            {/* Empty */}
            {!isLoading && groups.length === 0 && (
                <div className="flex flex-col items-center rounded-2xl border border-dashed py-20 text-center">
                    <Search className="mb-3 h-10 w-10 text-muted-foreground/50" />
                    <p className="font-medium">ბრენდი ვერ მოიძებნა</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        სცადეთ სხვა სახელით ძებნა
                    </p>
                </div>
            )}

            {/* Letter jump bar */}
            {!isLoading && groups.length > 1 && !query && (
                <div className="sticky top-[74px] z-30 -mx-6 mb-6 overflow-x-auto border-b bg-background/90 px-6 py-3 backdrop-blur [scrollbar-width:none]">
                    <div className="flex gap-1.5">
                        {groups.map(([letter]) => (
                            <button
                                key={letter}
                                onClick={() => jumpTo(letter)}
                                className="h-8 w-8 shrink-0 rounded-lg text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                            >
                                {letter}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Brand groups */}
            <div className="space-y-10">
                {groups.map(([letter, items]) => (
                    <section key={letter} id={`brand-${letter}`} className="scroll-mt-32">
                        <div className="mb-4 flex items-center gap-4">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary">
                                {letter}
                            </span>
                            <div className="h-px flex-1 bg-border" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                            {items.map((brand) => (
                                // Adjust this route to wherever your brand's products live
                                <Link
                                    key={brand.uid}
                                    to={`/brands/${brand.uid}`}
                                    className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
                                >
                                    <div className="flex h-28 items-center justify-center bg-slate-50 p-5 dark:bg-slate-900">
                                        <BrandLogo brand={brand} />
                                    </div>
                                    <div className="flex items-center justify-between gap-2 p-4">
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold">{brand.name}</p>
                                            {typeof brand.products_count === 'number' && (
                                                <p className="text-xs text-muted-foreground">
                                                    {brand.products_count} პროდუქტი
                                                </p>
                                            )}
                                        </div>
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                            <ArrowUpRight className="h-4 w-4" />
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};

export default BrandsPage;