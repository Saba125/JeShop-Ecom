import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import clsx from 'clsx';
import { useGetProductsByBrand } from '@/api/brands/get_products';
import { addItemToWishlist } from '@/store/wishListSlice';
import { API_URL } from '@/constants';
import type { TGetProducts } from '@/types';
import CCard from '@/components/common/cart';
import { Button } from '@/components/ui/button';

const SORTS = [
    { value: 'newest', label: 'ახალი' },
    { value: 'price-low', label: 'ფასი ↑' },
    { value: 'price-high', label: 'ფასი ↓' },
] as const;
type SortValue = (typeof SORTS)[number]['value'];

/* ---------- helpers (same sale math as the rest of the shop) ---------- */

const getActiveSale = (p: TGetProducts) => p.sales_items?.find((s) => s.is_active === 1);

const getDiscountedPrice = (p: TGetProducts) => {
    const sale = getActiveSale(p);
    if (!sale) return null;
    const price = parseFloat(p.price);
    if (sale.type === 1) return price - (price * sale.amount) / 100;
    if (sale.type === 2) return price - sale.amount;
    return null;
};

const effectivePrice = (p: TGetProducts) => getDiscountedPrice(p) ?? parseFloat(p.price);

const ProductsByBrandPage = () => {
    const params = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { data, isLoading } = useGetProductsByBrand(params.uid!);

    const [sortBy, setSortBy] = useState<SortValue>('newest');
    const [favorites, setFavorites] = useState<number[]>(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('wishlist') || '[]');
            return stored.map((item: any) => item.product_uid);
        } catch {
            return [];
        }
    });

    const products: TGetProducts[] = useMemo(
        () => (Array.isArray(data) ? data : ((data as any)?.data ?? [])),
        [data]
    );

    // brand info comes embedded in every product
    const brand = products[0]?.brand;

    const sorted = useMemo(() => {
        const list = [...products];
        if (sortBy === 'price-low') list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
        else if (sortBy === 'price-high') list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
        else list.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
        return list;
    }, [products, sortBy]);

    const toggleFavorite = (product: TGetProducts) => {
        const discounted = getDiscountedPrice(product);
        const original = parseFloat(product.price);
        setFavorites((prev) =>
            prev.includes(product.uid) ? prev.filter((f) => f !== product.uid) : [...prev, product.uid]
        );
        dispatch(
            addItemToWishlist({
                product_uid: product.uid,
                product_image: product.image || '',
                has_sale: !!getActiveSale(product),
                new_price: discounted || original,
                old_price: discounted ? original : null,
                product_name: product.name,
                quantity: 1,
                stock: product.stock,
            })
        );
    };

    const openProduct = (product: TGetProducts) => {
        const slug = product.name.toLowerCase().trim().replace(/\s+/g, '-');
        navigate(`/product/${slug}/${product.uid}`);
    };

    return (
        <div className="mx-auto w-full max-w-[1600px] px-6 py-8">
            <Link
                to="/brands"
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                ყველა ბრენდი
            </Link>

            {/* Brand banner */}
            {brand && (
                <div className="relative mb-8 flex items-center gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-6 text-primary-foreground md:gap-6 md:p-8">
                    <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
                    <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/10" />

                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-background text-3xl font-bold text-primary shadow-lg md:h-24 md:w-24">
                        {brand.image ? (
                            <img
                                src={`${API_URL}${brand.image}`}
                                alt={brand.name}
                                className="h-full w-full object-contain p-3"
                            />
                        ) : (
                            brand.name.charAt(0).toUpperCase()
                        )}
                    </div>

                    <div className="relative min-w-0">
                        <h1 className="truncate text-2xl font-bold tracking-tight md:text-4xl">
                            {brand.name}
                        </h1>
                        {brand.description && (
                            <p className="mt-1 line-clamp-2 text-sm text-primary-foreground/80 md:text-base">
                                {brand.description}
                            </p>
                        )}
                        <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                            {products.length} პროდუქტი
                        </span>
                    </div>
                </div>
            )}

            {/* Loading */}
            {isLoading && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="animate-pulse space-y-3">
                            <div className="aspect-square w-full rounded-lg bg-muted" />
                            <div className="h-4 w-3/4 rounded bg-muted" />
                            <div className="h-4 w-1/3 rounded bg-muted" />
                        </div>
                    ))}
                </div>
            )}

            {/* Empty */}
            {!isLoading && products.length === 0 && (
                <div className="flex flex-col items-center rounded-2xl border border-dashed py-20 text-center">
                    <PackageSearch className="mb-3 h-12 w-12 text-muted-foreground/50" />
                    <p className="font-medium">ამ ბრენდის პროდუქტები ვერ მოიძებნა</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        სცადეთ სხვა ბრენდის არჩევა
                    </p>
                    <Button className="mt-5" onClick={() => navigate('/brands')}>
                        ბრენდებზე დაბრუნება
                    </Button>
                </div>
            )}

            {/* Products */}
            {!isLoading && products.length > 0 && (
                <>
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <h2 className="text-lg font-semibold">პროდუქტები</h2>
                        <div className="flex rounded-lg bg-muted p-1">
                            {SORTS.map((s) => (
                                <button
                                    key={s.value}
                                    onClick={() => setSortBy(s.value)}
                                    className={clsx(
                                        'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                                        sortBy === s.value
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground'
                                    )}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {sorted.map((product) => (
                            <CCard
                                key={product.uid}
                                product={product}
                                favorites={favorites}
                                toggleFavorite={toggleFavorite}
                                onClick={() => openProduct(product)}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default ProductsByBrandPage;