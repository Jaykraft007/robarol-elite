import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router";

import { SiteLayout } from "../components/layout/site-layout";
import { SiteDataProvider } from "../modules/site-data/site-data.context";
import { AboutPage } from "../pages/about-page";
import { ContactPage } from "../pages/contact-page";
import { FitnessPage } from "../pages/fitness-page";
import { FinancePage } from "../pages/finance-page";
import { HomePage } from "../pages/home-page";
import { InventoryPage } from "../pages/inventory-page";
import { ListingDetailPage } from "../pages/listing-detail-page";
import { NotFoundPage } from "../pages/not-found-page";
import { ServicesPage } from "../pages/services-page";
import { CoeCarGuidePage, YachtGuidePage } from "../pages/guide-pages";

const AdminSessionProvider = lazy(() =>
    import("../modules/admin-session/admin-session.context").then((module) => ({ default: module.AdminSessionProvider }))
);
const AdminRouteGuard = lazy(() =>
    import("../components/admin/admin-route-guard").then((module) => ({ default: module.AdminRouteGuard }))
);
const AdminLayout = lazy(() => import("../components/admin/admin-layout").then((module) => ({ default: module.AdminLayout })));
const AdminLoginPage = lazy(() => import("../pages/admin-login-page").then((module) => ({ default: module.AdminLoginPage })));
const AdminSignupPage = lazy(() => import("../pages/admin-signup-page").then((module) => ({ default: module.AdminSignupPage })));
const AdminListingsPage = lazy(() => import("../pages/admin-listings-page").then((module) => ({ default: module.AdminListingsPage })));
const AdminInquiriesPage = lazy(() => import("../pages/admin-inquiries-page").then((module) => ({ default: module.AdminInquiriesPage })));
const AdminListingFormPage = lazy(() =>
    import("../pages/admin-listing-form-page").then((module) => ({ default: module.AdminListingFormPage }))
);

function AppRoot() {
    return (
        <SiteDataProvider scope="public">
            <SiteLayout />
        </SiteDataProvider>
    );
}

function AdminRoot() {
    return (
        <AdminSessionProvider>
            <AdminRouteGuard>
                <SiteDataProvider scope="admin">
                    <AdminLayout />
                </SiteDataProvider>
            </AdminRouteGuard>
        </AdminSessionProvider>
    );
}

export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppRoot />,
        children: [
            { index: true, element: <HomePage /> },
            { path: "inventory", element: <InventoryPage /> },
            { path: "inventory/:listingSlug", element: <ListingDetailPage /> },
            { path: "services", element: <ServicesPage /> },
            { path: "fitness", element: <FitnessPage /> },
            { path: "finance", element: <FinancePage /> },
            { path: "about", element: <AboutPage /> },
            { path: "contact", element: <ContactPage /> },
            { path: "guides/buying-a-coe-car-in-singapore", element: <CoeCarGuidePage /> },
            { path: "guides/yacht-buying-and-loan-singapore", element: <YachtGuidePage /> }
        ]
    },
    {
        path: "/admin/login",
        element: (
            <Suspense fallback={null}>
                <AdminSessionProvider>
                    <AdminLoginPage />
                </AdminSessionProvider>
            </Suspense>
        )
    },
    {
        path: "/admin/signup",
        element: (
            <Suspense fallback={null}>
                <AdminSessionProvider>
                    <AdminSignupPage />
                </AdminSessionProvider>
            </Suspense>
        )
    },
    {
        path: "/admin",
        element: (
            <Suspense fallback={null}>
                <AdminRoot />
            </Suspense>
        ),
        children: [
            { index: true, element: <Navigate to="/admin/listings" replace /> },
            { path: "listings", element: <AdminListingsPage /> },
            { path: "inquiries", element: <AdminInquiriesPage /> },
            { path: "listings/new", element: <AdminListingFormPage /> },
            { path: "listings/:listingId/edit", element: <AdminListingFormPage /> }
        ]
    },
    {
        path: "*",
        element: <NotFoundPage />
    }
]);
