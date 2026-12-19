import type { RootState } from '@/store/store';
import { useSelector, useDispatch } from 'react-redux';
import { Heart, ShoppingCart, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { removeItemFromWishlist } from '@/store/wishListSlice';
import { addItemToCart } from '@/store/cartSlice';
import { API_URL } from '@/constants';
import type { WishlistItems } from '@/types';
import Empty from '@/components/common/empty';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const card = 'rounded-3xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800';

const Wishlist = () => {
    const wishlist = useSelector((state: RootState) => state.wishlist.products);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleRemove = (product: WishlistItems) => {
        dispatch(removeItemFromWishlist(product));
    };

    const handleAddToCart = (item: any) => {
        dispatch(addItemToCart(item));
    };

    const available = wishlist.filter((item) => item.stock > 0);

    const handleAddAllToCart = () => {
        available.forEach((item) => dispatch(addItemToCart(item)));
    };

    const totalValue = wishlist.reduce((sum, item) => sum + item.new_price, 0);

    if (wishlist.length === 0) {
        return (
            <Empty
                cn="border-0 shadow-none"
                title="თქვენი სურვილების სია ცარიელია"
                subTitle="დაამატეთ პროდუქტები რომლებიც მოგწონთ"
                icon={Heart}
                iconCn="w-16 h-16 mx-auto text-gray-500 mb-2"
                extraBtn="დაიწყე შოპინგი"
                extraBtnCn="mt-4"
                extraBtnIcon={ShoppingCart}
                onClick={() => navigate('/')}
            />
        );
    }

    return (
        <div className="container mx-auto px-4 lg:px-0 py-6 md:py-8">
            <div className="flex items-baseline gap-3 mb-6 md:mb-8">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">სურვილების სია</h1>
                <span className="text-slate-500 dark:text-slate-400">{wishlist.length}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Items */}
                <div className="lg:col-span-8 space-y-3">
                    {wishlist.map((item) => {
                        const inStock = item.stock > 0;
                        const discount =
                            item.has_sale && item.old_price
                                ? Math.round(((item.old_price - item.new_price) / item.old_price) * 100)
                                : 0;

                        return (
                            <article
                                key={item.product_uid}
                                className={clsx(card, 'p-3 sm:p-4 flex gap-4')}
                            >
                                <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                                    {item.product_image ? (
                                        <img
                                            src={`${API_URL}${item.product_image}`}
                                            alt={item.product_name}
                                            className={clsx(
                                                'w-full h-full object-contain p-2',
                                                !inStock && 'opacity-50'
                                            )}
                                        />
                                    ) : (
                                        <Package className="w-8 h-8 text-slate-300" />
                                    )}
                                    {discount > 0 && (
                                        <span className="absolute top-1.5 left-1.5 rounded-full bg-red-500 text-white text-xs font-medium px-2 py-0.5">
                                            -{discount}%
                                        </span>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                                    <div className="flex-1 min-w-0 space-y-1.5">
                                        <h3 className="font-semibold leading-snug line-clamp-2">
                                            {item.product_name}
                                        </h3>
                                        <span
                                            className={clsx(
                                                'inline-flex items-center gap-1.5 text-sm font-medium',
                                                inStock ? 'text-emerald-600' : 'text-red-600'
                                            )}
                                        >
                                            <span
                                                className={clsx(
                                                    'w-2 h-2 rounded-full',
                                                    inStock ? 'bg-emerald-500' : 'bg-red-500'
                                                )}
                                            />
                                            {inStock ? `${item.stock} ერთეული` : 'არ არის მარაგში'}
                                        </span>
                                    </div>

                                    <div className="sm:text-right sm:min-w-[96px]">
                                        <p className="text-xl font-bold text-[#006FEA]">
                                            {item.new_price.toFixed(2)} ₾
                                        </p>
                                        {item.has_sale && item.old_price && (
                                            <p className="text-sm text-slate-400 line-through">
                                                {item.old_price.toFixed(2)} ₾
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            className="flex-1 sm:flex-none h-11 rounded-xl bg-[#006FEA] hover:bg-[#0056cc] text-white font-semibold"
                                            onClick={() => handleAddToCart(item)}
                                            disabled={!inStock}
                                        >
                                            <ShoppingCart className="w-4 h-4 mr-2" />
                                            კალათაში
                                        </Button>
                                        <Button
                                            variant="outline"
                                            aria-label="წაშლა"
                                            className="h-11 w-11 rounded-xl p-0 text-slate-500 hover:text-red-600"
                                            onClick={() => handleRemove(item)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {/* Summary */}
                <aside className={clsx(card, 'lg:col-span-4 lg:sticky lg:top-6 p-6 space-y-5')}>
                    <h2 className="text-lg font-semibold">შეჯამება</h2>

                    <dl className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <dt className="text-slate-500 dark:text-slate-400">სულ პროდუქტები</dt>
                            <dd className="font-semibold tabular-nums">{wishlist.length}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-500 dark:text-slate-400">მარაგშია</dt>
                            <dd className="font-semibold tabular-nums">{available.length}</dd>
                        </div>
                        <div className="flex items-baseline justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                            <dt className="text-slate-500 dark:text-slate-400">საერთო ღირებულება</dt>
                            <dd className="text-2xl font-bold text-[#006FEA] tabular-nums">
                                {totalValue.toFixed(2)} ₾
                            </dd>
                        </div>
                    </dl>

                    <Button
                        onClick={handleAddAllToCart}
                        disabled={available.length === 0}
                        className="w-full h-12 rounded-xl bg-[#006FEA] hover:bg-[#0056cc] text-white font-semibold"
                    >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        ყველას კალათაში დამატება
                    </Button>
                </aside>
            </div>
        </div>
    );
};

export default Wishlist;