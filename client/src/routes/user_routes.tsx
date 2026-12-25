import ErrorElement from '@/error-element';
import ProductsLayout from '@/pages/(store)/(client)/(products)/layout';
import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProductDetails from '@/pages/(store)/(client)/(products)/product_details';
import ContactUs from '@/pages/contact_us';
import AboutUs from '@/pages/about_us';
import Wishlist from '@/pages/(store)/wishlist';
import Category from '@/pages/(store)/category';
import TermsPage from '@/pages/terms';
import SaleProductsSection from '@/components/common/sale-products-section';
import FeaturedProductsSection from '@/components/common/featured-products-section';
import ProfilePage from '@/pages/profile';
import BrandsPage from '@/pages/brands/page';
import ProductsByBrandPage from '@/pages/products_by_brand/page';
import CheckoutPage from '@/pages/checkout/page';
import CheckoutPageSuccess from '@/pages/checkout_success/page';
const AuthLayout = lazy(() => import('../pages/(auth)/layout'));
const SignIn = lazy(() => import('../pages/(auth)/sign-in'));
const SignUp = lazy(() => import('../pages/(auth)/sign-up'));
const StoreLayout = lazy(() => import('../pages/(store)/(client)/layout'));
const MainPage = lazy(() => import('../pages/(store)/(client)'));
const UserRoutes = () => {
    const userRoutes = [
        {
            path: '/',
            element: <StoreLayout />,
            errorElement: <ErrorElement />,
            children: [
                {
                    path: '/',
                    element: <MainPage />,
                },
                {
                    path: 'products',
                    element: <ProductsLayout />,
                    children: [
                        {
                            path: 'category/:name',
                            element: <Category />,
                        },
                    ],
                },
                {
                    path: 'product/:name/:uid',
                    element: <ProductDetails />,
                },
             
                {
                    path: 'product/:name/:uid',
                    element: <ProductDetails />,
                },
                {
                    path: 'deals',
                    element: <SaleProductsSection isFullPage />,
                },
                {
                    path: 'featured',
                    element: <FeaturedProductsSection isFullPage />,
                },

                {
                    path: 'contact',
                    element: <ContactUs />,
                },
                {
                    path: 'profile',
                    element: <ProfilePage />,
                },

                {
                    path: 'about-us',
                    element: <AboutUs />,
                },
                {
                    path: 'wishlist',
                    element: <Wishlist />,
                },
                {
                    path: 'terms',
                    element: <TermsPage />,
                },
                {
                    path: 'brands',
                    element: <BrandsPage />,
                },
                {
                    path: 'brands/:uid',
                    element: <ProductsByBrandPage />,
                },
                {
                    path: 'checkout',
                    element: <CheckoutPage />,
                },
                {
                    path: 'checkout/success',
                    element: <CheckoutPageSuccess />,
                },
            ],
        },
        {
            path: '/auth',
            element: <AuthLayout />,
            errorElement: <ErrorElement />,
            children: [
                {
                    index: true,
                    element: <Navigate to="/auth/login" replace />,
                },
                {
                    path: 'login',
                    element: <SignIn />,
                },
                {
                    path: 'register',
                    element: <SignUp />,
                },
            ],
        },
    ];
    return createBrowserRouter(userRoutes);
};

export default UserRoutes;
