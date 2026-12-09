"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import {
  HomeIcon,
  BellIcon,
  TruckIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  MapIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  CreditCardIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
} from "@/components/Icons";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { notifications, incidents, settings } = useEntrepriseData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.lue).length;
  const openIncidentsCount = incidents.filter((i) => i.statut === "OUVERT").length;

  const handleLogout = () => {
    router.push("/auth/login");
  };

  const navigation = [
    { name: "Supervision", href: "/dashboard", icon: HomeIcon },
    { name: "Routes & Arrêts", href: "/dashboard/routes", icon: MapPinIcon },
    { name: "Mes Véhicules", href: "/dashboard/my-vehicles", icon: TruckIcon },
    { name: "Mes Chauffeurs", href: "/dashboard/my-drivers", icon: UserGroupIcon },
    { name: "Planification", href: "/dashboard/assignments", icon: ClipboardDocumentListIcon, badge: openIncidentsCount > 0 ? openIncidentsCount : null },
    { name: "Trajets", href: "/dashboard/my-trips", icon: MapIcon },
    { name: "Revenus Cash", href: "/dashboard/my-revenue", icon: CurrencyDollarIcon },
    { name: "Notifications", href: "/dashboard/notifications", icon: BellIcon, badge: unreadCount > 0 ? unreadCount : null },
    { name: "Abonnement", href: "/dashboard/subscription", icon: CreditCardIcon },
    { name: "Paramètres", href: "/dashboard/settings", icon: Cog6ToothIcon },
  ];

  const SidebarContent = ({ onNavigate }) => (
    <>
      <div className="p-6 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-3">
          <img src="/assets/images/image1.png" alt="TransFlex Logo" className="h-8 rounded" />
          <span className="font-extrabold tracking-tight text-sm text-foreground">
            Entreprise
          </span>
        </div>
        {onNavigate && (
          <button onClick={onNavigate} className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 text-text-secondary">
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                isActive
                  ? "bg-primary-red/10 text-primary-red font-bold"
                  : "text-text-secondary hover:bg-gray-50 hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-3">
                <item.icon className={`h-5 w-5 ${isActive ? "text-primary-red" : "text-text-muted"}`} />
                <span className="text-sm">{item.name}</span>
              </span>
              {item.badge && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-primary-red text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl mb-3 bg-gray-50">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-red to-primary-orange flex items-center justify-center text-white font-bold text-sm shrink-0">
            {settings.companyName.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate text-foreground">
              {settings.companyName}
            </p>
            <p className="text-xs truncate text-text-secondary">
              {settings.email}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer text-text-secondary hover:bg-primary-red/10 hover:text-primary-red"
        >
          <ArrowLeftOnRectangleIcon className="h-5 w-5" />
          Déconnexion
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-gray-50 text-foreground">
      {/* Desktop Sidebar */}
      <aside className="w-64 border-r flex-col hidden md:flex sticky top-0 h-screen bg-white border-gray-200">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] h-full flex flex-col z-10 shadow-2xl bg-white">
            <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden px-4 py-3.5 border-b flex justify-between items-center sticky top-0 z-30 bg-white border-gray-200">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 text-foreground"
              aria-label="Ouvrir le menu"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
            <img src="/assets/images/image1.png" alt="TransFlex Logo" className="h-6 rounded" />
            <span className="font-extrabold tracking-tight text-sm">TransFlex</span>
          </div>
          <Link
            href="/dashboard/notifications"
            className="relative p-2 rounded-lg hover:bg-gray-100/10"
          >
            <BellIcon className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-primary-red" />
            )}
          </Link>
        </header>

        <main className="flex-1 overflow-y-auto bg-gray-50/60">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
