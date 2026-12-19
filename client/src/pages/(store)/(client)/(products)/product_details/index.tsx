import { useGetSingleProduct } from '@/api/products/get_single';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    ShoppingCart,
    Heart,
    Share2,
    Plus,
    Minus,
    Package,
    ShieldCheck,
    MapPin,
    Clock,
    Star,
    Sparkles,
    Zap,
    StarIcon,
    ChevronRight,
    ChevronLeft,
    EditIcon,
    BadgeCheck,
} from 'lucide-react';
import { API_URL } from '@/constants';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { type Review, type TGetProducts } from '@/types';
import { useGetSimilarProducts } from '@/api/products/get_similar';
import { addItemToCart } from '@/store/cartSlice';
import { CButton } from '@/components/common/custom-button';
import ReviewsModal from '@/components/common/review-modal';
import { useGetReviews } from '@/api/reviews/get';
import type { RootState } from '@/store/store';
import clsx from 'clsx';
import CCard from '@/components/common/cart';
import { addItemToWishlist } from '@/store/wishListSlice';

const card = 'rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800';

const AVATAR_COLORS = [
    'bg-teal-600',
    'bg-blue-600',
    'bg-violet-600',
    'bg-pink-600',
    'bg-indigo-600',
    'bg-emerald-600',
    'bg-orange-600',
    'bg-red-600',
];


// ---------------------------------------------------------------------------
// Design preview: placeholder keyboard images (SVG, no files needed).
// Set to false when you're done reviewing the layout to use real product images.
// ---------------------------------------------------------------------------
const FORCE_PLACEHOLDER = true;

const keyboardSvg = (body: string, key: string, accent: string) => {
    const rows = [
        Array(14).fill(22),
        [34, ...Array(12).fill(22)],
        [40, ...Array(12).fill(22)],
        [48, ...Array(10).fill(22), 56],
        [28, 28, 28, 150, 28, 28, 28],
    ];
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180"><rect x="6" y="24" width="388" height="152" rx="18" fill="#000" opacity=".18"/><rect x="6" y="14" width="388" height="152" rx="18" fill="${body}"/>`;
    rows.forEach((row, i) => {
        const total = row.reduce((a, b) => a + b, 0) + 5 * (row.length - 1);
        let x = (400 - total) / 2;
        row.forEach((w, j) => {
            const isAccent =
                (i === 0 && j === 0) || (i === 2 && j === row.length - 1) || (i === 3 && j === row.length - 1);
            svg += `<rect x="${x}" y="${28 + i * 27}" width="${w}" height="22" rx="4" fill="${isAccent ? accent : key}"/>`;
            x += w + 5;
        });
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg + '</svg>')}`;
};

const PLACEHOLDER_IMAGES = [
    keyboardSvg('#1e293b', '#475569', '#006FEA'),
    keyboardSvg('#cbd5e1', '#f8fafc', '#f59e0b'),
    keyboardSvg('#4c1d95', '#6d28d9', '#f472b6'),
];

const TABS = [
    { id: 'details', label: 'დეტალები' },
    { id: 'reviews', label: 'მიმოხილვები' },
    { id: 'similar', label: 'მსგავსი პროდუქტები' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const Stars = ({ value, size = 'w-4 h-4' }: { value: number; size?: string }) => (
    <div className="flex">
        {[1, 2, 3, 4, 5].map((s) => (
            <Star
                key={s}
                className={clsx(
                    size,
                    s <= Math.round(value)
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-transparent text-slate-300 dark:text-slate-600'
                )}
            />
        ))}
    </div>
);

const ProductDetails = () => {
    const params = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.user);
    const uid = Number(params.uid);
    console.log(user)
    const { data: product, isLoading } = useGetSingleProduct(uid);
    const { data: similarProducts, isLoading: isSimilarLoading } = useGetSimilarProducts(uid);
    const { data: reviews, isLoading: isReviewsLoading } = useGetReviews(uid);

    const [favorites, setFavorites] = useState<number[]>(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('wishlist') || '[]');
            return stored.map((item: any) => item.product_uid);
        } catch {
            return [];
        }
    });
    const [selectedReview, setSelectedReview] = useState<Review | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [addReviewModal, setAddReviewModal] = useState(false);
    const [tab, setTab] = useState<TabId>('details');
    const trackRef = useRef<HTMLDivElement>(null);
    const tabsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        setQuantity(1);
        setSelectedImage(0);
        setTab('details');
    }, [uid]);

    const ratingStats = useMemo(() => {
        const list = reviews ?? [];
        const total = list.length;
        const average = total ? list.reduce((s, r) => s + r.rating, 0) / total : 0;
        const counts = [5, 4, 3, 2, 1].map((n) => ({
            n,
            count: list.filter((r) => Math.round(r.rating) === n).length,
        }));
        return { total, average, counts };
    }, [reviews]);

    const getActiveSale = (p: TGetProducts) => p.sales_items?.find((sale) => sale.is_active === 1);

    const calculateDiscountedPrice = (p: TGetProducts) => {
        const sale = getActiveSale(p);
        if (!sale) return null;
        const price = parseFloat(p.price);
        if (sale.type === 1) return price - (price * sale.amount) / 100;
        if (sale.type === 2) return price - sale.amount;
        return null;
    };

    const isNewProduct = (p: TGetProducts) => dayjs().diff(dayjs(p.created_at), 'hour') <= 10;

    const buildCartPayload = (p: TGetProducts, qty: number) => {
        const discounted = calculateDiscountedPrice(p);
        const original = parseFloat(p.price);
        return {
            product_uid: p.uid,
            product_image: p.image || '',
            has_sale: !!getActiveSale(p),
            new_price: discounted || original,
            old_price: discounted ? original : null,
            product_name: p.name,
            quantity: qty,
            stock: p.stock,
        };
    };

    const toggleFavorite = () => {
        if (!product) return;
        setFavorites((prev) =>
            prev.includes(product.uid)
                ? prev.filter((fav) => fav !== product.uid)
                : [...prev, product.uid]
        );
        dispatch(addItemToWishlist(buildCartPayload(product, 1)));
    };

    const handleAddToCart = () => {
        if (product) dispatch(addItemToCart(buildCartPayload(product, quantity)));
    };

    const scrollSimilar = (dir: 1 | -1) => {
        const el = trackRef.current;
        if (!el) return;
        el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
    };

    const openReviewsTab = () => {
        setTab('reviews');
        tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-6">
                <div className="grid lg:grid-cols-12 gap-8 animate-pulse">
                    <div className="lg:col-span-7 aspect-[4/3] rounded-3xl bg-slate-200 dark:bg-slate-800" />
                    <div className="lg:col-span-5 h-[420px] rounded-3xl bg-slate-200 dark:bg-slate-800" />
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col items-center justify-center h-64">
                    <p className="text-xl font-semibold mb-3">პროდუქტი არ მოიძებნა</p>
                    <Button onClick={() => navigate('/')}>მთავარ გვერდზე დაბრუნება</Button>
                </div>
            </div>
        );
    }

    const discountedPrice = calculateDiscountedPrice(product);
    const originalPrice = parseFloat(product.price);
    const finalPrice = discountedPrice || originalPrice;
    const discountPercent = discountedPrice
        ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
        : 0;
    const inStock = product.stock > 0;
    const isNew = isNewProduct(product);
    const isFavorite = favorites.includes(product.uid);
    const realImages = [product.image].filter(Boolean).map((img) => `${API_URL}${img}`);
    const images = FORCE_PLACEHOLDER ? PLACEHOLDER_IMAGES : realImages;

    const specs = [
        { label: 'კატეგორია', value: product.category?.name },
        { label: 'ბრენდი', value: product.brand?.name || 'N/A' },
        { label: 'წონა', value: `${product.weight} ${product.unit?.name ?? ''}` },
        { label: 'მარაგი', value: inStock ? `${product.stock} ცალი` : 'ამოიწურა' },
        { label: 'პროდუქტის ID', value: `#${product.uid}` },
    ];

    return (
        <>
            <div className="min-h-screen py-6">
                <div className="container mx-auto px-4 lg:px-0">
                    {/* Top: gallery + buy card */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Gallery */}
                        <div className="lg:col-span-7 space-y-4">
                            <div
                                className={clsx(
                                    card,
                                    'relative aspect-[4/3] flex items-center justify-center p-10'
                                )}
                            >
                                {(isNew || discountPercent > 0) && (
                                    <div className="absolute top-4 left-4 flex gap-2">
                                        {discountPercent > 0 && (
                                            <Badge className="bg-red-500 hover:bg-red-500 text-white rounded-full px-3 py-1">
                                                -{discountPercent}%
                                            </Badge>
                                        )}
                                        {isNew && (
                                            <Badge className="bg-[#006FEA] hover:bg-[#006FEA] text-white rounded-full px-3 py-1">
                                                <Sparkles className="w-3 h-3 mr-1" />
                                                ახალი
                                            </Badge>
                                        )}
                                    </div>
                                )}
                                {images[selectedImage] ? (
                                    <img
                                        src={images[selectedImage]}
                                        alt={product.name}
                                        className="max-w-full max-h-full object-contain"
                                    />
                                ) : (
                                    <Package className="w-32 h-32 text-slate-300" />
                                )}
                            </div>
                            {images.length > 1 && (
                                <div className="flex gap-3">
                                    {images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedImage(i)}
                                            aria-label={`სურათი ${i + 1}`}
                                            className={clsx(
                                                'w-20 h-20 rounded-xl overflow-hidden bg-white dark:bg-slate-900 border-2 transition',
                                                selectedImage === i
                                                    ? 'border-[#006FEA]'
                                                    : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                                            )}
                                        >
                                            <img
                                                src={img}
                                                alt=""
                                                className="w-full h-full object-contain p-1"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Sticky buy card */}
                        <aside className={clsx(card, 'lg:col-span-5 lg:sticky lg:top-6 p-6 space-y-5')}>
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
                                    {product.category?.name}
                                    {product.brand?.name ? ` · ${product.brand.name}` : ''}
                                </p>
                                <h1 className="text-2xl font-bold leading-tight">{product.name}</h1>
                                {ratingStats.total > 0 && (
                                    <button
                                        onClick={openReviewsTab}
                                        className="flex items-center gap-2 mt-2 text-sm hover:underline"
                                    >
                                        <Stars value={ratingStats.average} />
                                        <span className="font-semibold">
                                            {ratingStats.average.toFixed(1)}
                                        </span>
                                        <span className="text-slate-500">({ratingStats.total})</span>
                                    </button>
                                )}
                            </div>

                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-bold text-[#006FEA]">
                                    {finalPrice.toFixed(2)}₾
                                </span>
                                {discountedPrice && (
                                    <span className="text-lg text-slate-400 line-through">
                                        {originalPrice.toFixed(2)}₾
                                    </span>
                                )}
                            </div>

                            <span
                                className={clsx(
                                    'inline-flex items-center gap-2 text-sm font-medium',
                                    inStock ? 'text-emerald-600' : 'text-red-600'
                                )}
                            >
                                <span
                                    className={clsx(
                                        'w-2 h-2 rounded-full',
                                        inStock ? 'bg-emerald-500' : 'bg-red-500'
                                    )}
                                />
                                {inStock ? `${product.stock} ცალი მარაგშია` : 'ამოიწურა'}
                            </span>

                            <div className="flex items-center gap-3">
                                <div className="flex items-center rounded-xl ring-1 ring-slate-200 dark:ring-slate-700">
                                    <Button
                                        variant="ghost"
                                        aria-label="შემცირება"
                                        className="h-12 w-11 rounded-l-xl rounded-r-none"
                                        disabled={quantity <= 1}
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    >
                                        <Minus className="w-4 h-4" />
                                    </Button>
                                    <span className="w-8 text-center font-semibold tabular-nums">
                                        {quantity}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        aria-label="გაზრდა"
                                        className="h-12 w-11 rounded-r-xl rounded-l-none"
                                        disabled={quantity >= product.stock}
                                        onClick={() =>
                                            setQuantity(Math.min(product.stock, quantity + 1))
                                        }
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                                <Button
                                    className="flex-1 h-12 rounded-xl bg-[#006FEA] hover:bg-[#0056cc] text-white font-semibold"
                                    disabled={!inStock}
                                    onClick={handleAddToCart}
                                >
                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                    კალათაში დამატება
                                </Button>
                            </div>

                            <Button
                                className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900 text-white font-semibold"
                                disabled={!inStock}
                            >
                                ყიდვა
                            </Button>

                            <div className="flex gap-2">
                                <Button
                                    variant="ghost"
                                    aria-pressed={isFavorite}
                                    className={clsx('flex-1', isFavorite && 'text-[#006FEA]')}
                                    onClick={toggleFavorite}
                                >
                                    <Heart
                                        className={clsx('w-4 h-4 mr-2', isFavorite && 'fill-current')}
                                    />
                                    რჩეულებში
                                </Button>
                                <Button variant="ghost" className="flex-1">
                                    <Share2 className="w-4 h-4 mr-2" />
                                    გაზიარება
                                </Button>
                            </div>

                            <ul className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400">
                                <li className="flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-[#006FEA] shrink-0" />
                                    სწრაფი მიწოდება ყველა კომპონენტზე
                                </li>
                                <li className="flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-[#006FEA] shrink-0" />
                                    გარანტია: 1 წელი
                                </li>
                                <li className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-[#006FEA] shrink-0" />
                                    ყოველდღე (კვირის გარდა) 11:00 – 20:00
                                </li>
                            </ul>
                        </aside>
                    </div>

                    {/* Tabs */}
                    <div ref={tabsRef} className="mt-12 scroll-mt-6">
                        <div
                            role="tablist"
                            className="flex gap-6 border-b border-slate-200 dark:border-slate-800 overflow-x-auto"
                        >
                            {TABS.map((t) => (
                                <button
                                    key={t.id}
                                    role="tab"
                                    aria-selected={tab === t.id}
                                    onClick={() => setTab(t.id)}
                                    className={clsx(
                                        'pb-3 -mb-px border-b-2 font-medium whitespace-nowrap transition-colors',
                                        tab === t.id
                                            ? 'border-[#006FEA] text-[#006FEA]'
                                            : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                    )}
                                >
                                    {t.label}
                                    {t.id === 'reviews' && ` (${ratingStats.total})`}
                                </button>
                            ))}
                        </div>

                        <div className="pt-6">
                            {/* Details */}
                            {tab === 'details' && (
                                <div className="grid lg:grid-cols-12 gap-6">
                                    <div className={clsx(card, 'lg:col-span-7 p-3')}>
                                        <dl className="text-sm">
                                            {specs.map((s, i) => (
                                                <div
                                                    key={s.label}
                                                    className={clsx(
                                                        'grid grid-cols-3 px-5 py-3.5 rounded-xl',
                                                        i % 2 === 0 &&
                                                            'bg-slate-50 dark:bg-slate-800/50'
                                                    )}
                                                >
                                                    <dt className="text-slate-500 dark:text-slate-400">
                                                        {s.label}
                                                    </dt>
                                                    <dd className="col-span-2 font-medium">
                                                        {s.value}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                    <div
                                        className={clsx(
                                            card,
                                            'lg:col-span-5 p-6 flex items-start gap-3 self-start text-sm'
                                        )}
                                    >
                                        <MapPin className="w-5 h-5 text-[#006FEA] shrink-0 mt-0.5" />
                                        <div className="text-slate-600 dark:text-slate-400 space-y-1">
                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                მისამართი
                                            </p>
                                            <p>ა.კაზბეგის 115</p>
                                            <p>მერაბ კოსტავას 73 (სამედიცინო სასახლის მიმდებარედ)</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Reviews */}
                            {tab === 'reviews' && (
                                <div className={clsx(card, 'p-6 lg:p-8')}>
                                    <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
                                        <h2 className="text-2xl font-bold">
                                            {ratingStats.total} მიმოხილვა
                                        </h2>
                                        <div className="flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950 px-4 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                            <BadgeCheck className="w-4 h-4" />
                                            ყველა მიმოხილვა დადასტურებული შესყიდვებიდან
                                        </div>
                                    </div>

                                    {isReviewsLoading ? (
                                        <div className="text-center py-12 text-muted-foreground">
                                            იტვირთება...
                                        </div>
                                    ) : ratingStats.total === 0 ? (
                                        <div className="text-center py-10">
                                            <Package className="w-14 h-14 text-slate-300 mx-auto mb-4" />
                                            <p className="font-medium">ჯერ არ არის შეფასებები</p>
                                            <p className="text-sm mb-5 text-slate-500 mt-1">
                                                იყავი პირველი, ვინც შეაფასებს ამ პროდუქტს
                                            </p>
                                            <CButton
                                                icon={StarIcon}
                                                text="შეფასების გაკეთება"
                                                onClick={() => {
                                                    console.log(`i am here`)
                                                    if (user.uid) {
                                                        setAddReviewModal(true)
                                                    } else {
                                                        navigate("/auth/login")
                                                    }
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div className="grid lg:grid-cols-12 gap-10">
                                            <div className="lg:col-span-4 space-y-5">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-6xl font-bold tracking-tight">
                                                        {ratingStats.average.toFixed(1)}
                                                    </span>
                                                    <div className="space-y-1">
                                                        <Stars
                                                            value={ratingStats.average}
                                                            size="w-5 h-5"
                                                        />
                                                        <p className="text-sm text-slate-500">
                                                            {ratingStats.total} შეფასება
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    {ratingStats.counts.map(({ n, count }) => (
                                                        <div
                                                            key={n}
                                                            className="flex items-center gap-3 text-sm"
                                                        >
                                                            <span className="w-3 tabular-nums">
                                                                {n}
                                                            </span>
                                                            <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                                                <div
                                                                    className="h-full rounded-full bg-amber-400"
                                                                    style={{
                                                                        width: `${(count / ratingStats.total) * 100}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                            <span className="w-6 text-right text-slate-500 tabular-nums">
                                                                {count}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <CButton
                                                    icon={StarIcon}
                                                    text="შეფასების დამატება"
                                                    onClick={() => {
                                                        setSelectedReview(null);
                                                        setAddReviewModal(true);
                                                    }}
                                                />
                                            </div>

                                            <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800">
                                                {reviews!.map((review) => {
                                                    const name =
                                                        review.user?.username ||
                                                        review.username ||
                                                        'Anonymous';
                                                    return (
                                                        <article
                                                            key={review.uid}
                                                            className="flex gap-4 py-5 first:pt-0 last:pb-0"
                                                        >
                                                            <div
                                                                className={clsx(
                                                                    'w-10 h-10 rounded-full text-white flex items-center justify-center font-semibold shrink-0',
                                                                    AVATAR_COLORS[
                                                                        name.charCodeAt(0) %
                                                                            AVATAR_COLORS.length
                                                                    ]
                                                                )}
                                                            >
                                                                {name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <h4 className="font-semibold">
                                                                        {name}
                                                                    </h4>
                                                                    <span className="text-sm text-slate-500">
                                                                        {dayjs(
                                                                            review.create_date
                                                                        ).format('MMM DD, YYYY')}
                                                                    </span>
                                                                </div>
                                                                <div className="my-1.5">
                                                                    <Stars value={review.rating} />
                                                                </div>
                                                                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                                                    {review.description}
                                                                </p>
                                                            </div>
                                                            {review.user?.uid === user.uid && (
                                                                <button
                                                                    aria-label="რედაქტირება"
                                                                    className="self-start p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                                                                    onClick={() => {
                                                                        setSelectedReview(review);
                                                                        setAddReviewModal(true);
                                                                    }}
                                                                >
                                                                    <EditIcon className="size-4" />
                                                                </button>
                                                            )}
                                                        </article>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Similar */}
                            {tab === 'similar' &&
                                (isSimilarLoading ? (
                                    <div className="flex items-center justify-center h-48 text-muted-foreground">
                                        იტვირთება...
                                    </div>
                                ) : similarProducts && similarProducts.length > 0 ? (
                                    <div>
                                        <div className="hidden sm:flex gap-2 justify-end mb-3">
                                            <Button
                                                variant="outline"
                                                aria-label="უკან"
                                                className="h-10 w-10 rounded-full p-0"
                                                onClick={() => scrollSimilar(-1)}
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                aria-label="წინ"
                                                className="h-10 w-10 rounded-full p-0"
                                                onClick={() => scrollSimilar(1)}
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <div
                                            ref={trackRef}
                                            className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                        >
                                            {similarProducts.map((sp) => (
                                                <div
                                                    key={sp.uid}
                                                    className="snap-start shrink-0 w-[70%] sm:w-[40%] lg:w-[23.5%]"
                                                >
                                                    <CCard
                                                        favorites={favorites}
                                                        product={sp}
                                                        toggleFavorite={() => {}}
                                                        hoveredId={null}
                                                        isSpecialSale={false}
                                                        onClick={() => {}}
                                                        setHoveredId={() => {}}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className={clsx(card, 'text-center py-12')}>
                                        <Package className="w-14 h-14 text-slate-300 mx-auto mb-4" />
                                        <p className="text-slate-500">
                                            მსგავსი პროდუქტები არ მოიძებნა
                                        </p>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </div>

            {addReviewModal && (
                <ReviewsModal
                    isOpen={addReviewModal}
                    setIsOpen={() => {
                        setAddReviewModal(false);
                        setSelectedReview(null);
                    }}
                    product_uid={uid}
                    review={selectedReview}
                />
            )}
        </>
    );
};

export default ProductDetails;