import { useGetProductsByCategory } from '@/api/products/get_by_category';
import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { addItemToWishlist } from '@/store/wishListSlice';
import { useDispatch } from 'react-redux';
import type { TGetProducts } from '@/types';
import CPagination from '@/components/common/custom-pagination';
import Empty from '@/components/common/empty';
import CCard from '@/components/common/cart';
import { redirectToPPage } from '@/lib/utils';

export type FiltersContext = {
    priceRange: number[];
    selectedBrands: string[];
    selectedPlugTypes: string[];
    inStock: boolean;
    onSale: boolean;
    sortBy: string;
    activeFiltersCount: number;
    clearAllFilters: () => void;
};

/* ---- pure helpers: no need to recreate them on every render ---- */

const getActiveSale = (product: TGetProducts) =>
    product.sales_items?.find((sale) => sale.is_active === 1);

const calculateDiscountedPrice = (product: TGetProducts) => {
    const sale = getActiveSale(product);
    if (!sale) return null;
    const price = parseFloat(product.price);
    if (sale.type === 1) return price - (price * sale.amount) / 100;
    if (sale.type === 2) return price - sale.amount;
    return null;
};

const Category = () => {
    const params = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const {
        priceRange,
        selectedBrands,
        selectedPlugTypes,
        inStock,
        onSale,
        sortBy,
        activeFiltersCount,
        clearAllFilters,
    } = useOutletContext<FiltersContext>();

    const [page, setPage] = useState(1);
    const [hoveredId, setHoveredId] = useState<number | null>(null);
    const [favorites, setFavorites] = useState<number[]>([]);

    // Any filter / category change should send the user back to page 1,
    // otherwise they can land on a page that no longer exists.
    useEffect(() => {
        setPage(1);
    }, [params.name, priceRange, selectedBrands, selectedPlugTypes, inStock, onSale, sortBy]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [page]);

    const filters = useMemo(
        () => ({
            priceRange,
            selectedBrands,
            selectedPlugTypes,
            inStock,
            onSale,
            sortBy,
            pagination: true,
            page,
        }),
        [priceRange, selectedBrands, selectedPlugTypes, inStock, onSale, sortBy, page]
    );

    const {
        data: products,
        isLoading,
        isFetching,
    } = useGetProductsByCategory(params.name!, filters, 500);

    const toggleFavorite = (product: TGetProducts) => {
        const discounted = calculateDiscountedPrice(product);
        const original = parseFloat(product.price);
        setFavorites((prev) =>
            prev.includes(product.uid)
                ? prev.filter((f) => f !== product.uid)
                : [...prev, product.uid]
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

    /* ---- loading: skeleton mirrors the real card (image + 2 lines + price) ---- */
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="animate-pulse space-y-3">
                        <div className="aspect-square w-full rounded-lg bg-muted" />
                        <div className="h-4 w-3/4 rounded bg-muted" />
                        <div className="h-4 w-1/3 rounded bg-muted" />
                    </div>
                ))}
            </div>
        );
    }

    /* ---- empty: if filters caused it, the fix is "clear filters", not "go home" ---- */
    if (!products || products.data.length === 0) {
        const filtered = activeFiltersCount > 0;
        return (
            <div className="p-6">
                <Empty
                    title="პროდუქტები ვერ მოიძებნა"
                    subTitle={
                        filtered
                            ? 'სცადეთ ფილტრების შეცვლა ან გასუფთავება'
                            : 'ამ კატეგორიაში პროდუქტები არ არის ხელმისაწვდომი'
                    }
                    extraBtn={filtered ? 'ფილტრების გასუფთავება' : 'უკან დაბრუნება'}
                    extraBtnCn="mt-5"
                    onClick={filtered ? clearAllFilters : () => navigate('/')}
                />
            </div>
        );
    }

    return (
        <div className="relative p-6">
            {/* Subtle refetch indicator that doesn't push the grid down */}
            {isFetching && (
                <div className="pointer-events-none absolute right-6 top-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    იტვირთება...
                </div>
            )}

            <div
                className={`grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
                    isFetching ? 'opacity-60' : ''
                }`}
            >
                {products.data.map((product) => (
                    <CCard
                        onClick={() => redirectToPPage(product, navigate)}
                        key={product.uid}
                        favorites={favorites}
                        product={product}
                        hoveredId={hoveredId}
                        isSpecialSale={false}
                        setHoveredId={setHoveredId}
                        toggleFavorite={toggleFavorite}
                    />
                ))}
            </div>

            <div className="mt-10">
                <CPagination
                    align="center"
                    page={page}
                    setPage={setPage}
                    totalPages={products.pagination.totalPages}
                />
            </div>
        </div>
    );
};

export default Category;
