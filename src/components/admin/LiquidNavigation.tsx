'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useSpring, useMotionValue, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Database,
  Download,
  Box,
  Settings,
  FileText,
  BookOpen,
  Layers,
  Home,
  HelpCircle,
} from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: any;
  description: string;
  badge?: string;
}

const navigationItems: NavItem[] = [
  {
    title: 'Overview',
    href: '/admin',
    icon: Home,
    description: 'Admin home and quick links',
  },
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard,
    description: 'Analytics and metrics overview',
  },
  {
    title: 'Inventory',
    href: '/admin/inventory',
    icon: Package,
    description: 'Product inventory management',
  },
  {
    title: 'Data Management',
    href: '/admin/data-management',
    icon: Database,
    description: 'Products, categories, and content',
  },
  {
    title: 'Assets',
    href: '/admin/assets',
    icon: Layers,
    description: 'Manage images, models, and files',
  },
  {
    title: 'Downloads',
    href: '/admin/downloads',
    icon: Download,
    description: 'Customer-facing downloads',
  },
  {
    title: '3D Models',
    href: '/admin/models',
    icon: Box,
    description: 'GLB/GLTF model library',
  },
  {
    title: 'Documentation',
    href: '/admin/docs',
    icon: BookOpen,
    description: 'Guides and references',
  },
  {
    title: 'Settings',
    href: '/admin/settings',
    icon: Settings,
    description: 'Site configuration',
  },
];

export default function LiquidNavigation() {
  const pathname = usePathname();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Liquid blob animation with spring physics
  const blobY = useSpring(0, { stiffness: 400, damping: 28 });
  const blobHeight = useSpring(48, { stiffness: 400, damping: 28 });
  const blobOpacity = useMotionValue(1);

  // Magnetic pull effect on hover
  const magneticX = useSpring(0, { stiffness: 300, damping: 20 });
  const magneticY = useSpring(0, { stiffness: 300, damping: 20 });

  const isActive = useCallback((href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname?.startsWith(href);
  }, [pathname]);

  useEffect(() => {
    const active = navigationItems.findIndex((item) => isActive(item.href));
    if (active !== -1) {
      setActiveIndex(active);
      const rect = itemRefs.current[active]?.getBoundingClientRect();
      const containerRect = itemRefs.current[active]?.parentElement?.getBoundingClientRect();
      if (rect && containerRect) {
        blobY.set(rect.top - containerRect.top);
        blobHeight.set(rect.height);
      }
    }
  }, [blobHeight, blobY, isActive, pathname]);

  const handleMouseEnter = (index: number, event: React.MouseEvent<HTMLDivElement>) => {
    setHoveredIndex(index);
    const rect = itemRefs.current[index]?.getBoundingClientRect();
    const containerRect = itemRefs.current[index]?.parentElement?.getBoundingClientRect();
    if (rect && containerRect) {
      blobY.set(rect.top - containerRect.top);
      blobHeight.set(rect.height);
    }

    // Magnetic pull effect
    const buttonRect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - buttonRect.left - buttonRect.width / 2;
    const y = event.clientY - buttonRect.top - buttonRect.height / 2;
    magneticX.set(x * 0.15);
    magneticY.set(y * 0.15);
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
    magneticX.set(0);
    magneticY.set(0);
    
    // Return to active item
    const rect = itemRefs.current[activeIndex]?.getBoundingClientRect();
    const containerRect = itemRefs.current[activeIndex]?.parentElement?.getBoundingClientRect();
    if (rect && containerRect) {
      blobY.set(rect.top - containerRect.top);
      blobHeight.set(rect.height);
    }
  };

  return (
    <nav className="relative py-6 px-4" role="navigation" aria-label="Admin navigation">
      {/* Animated Mesh Gradient Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'radial-gradient(circle at 50% 0%, rgba(26, 115, 232, 0.15), transparent 70%), radial-gradient(circle at 0% 100%, rgba(26, 115, 232, 0.1), transparent 70%)',
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
      </div>

      {/* Header with Glassmorphism */}
      <motion.div
        className="mb-6 px-4 py-4 rounded-2xl relative overflow-hidden"
        style={{
          backdropFilter: 'blur(20px)',
          background: 'rgba(255, 255, 255, 0.7)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 8px 32px rgba(26, 115, 232, 0.1)',
        }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-lg font-semibold" style={{ color: 'var(--admin-gray-900)' }}>
          Admin Panel
        </h2>
        <p className="text-xs mt-1" style={{ color: 'var(--admin-gray-600)' }}>
          Liquid Material Design
        </p>
      </motion.div>

      {/* Navigation Items */}
      <div className="relative">
        {/* Morphing Blob Indicator */}
        <motion.div
          className="absolute left-0 w-full rounded-2xl pointer-events-none z-0"
          style={{
            y: blobY,
            height: blobHeight,
            background: 'linear-gradient(135deg, rgba(26, 115, 232, 0.15), rgba(26, 115, 232, 0.08))',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(26, 115, 232, 0.2)',
            boxShadow: '0 4px 24px rgba(26, 115, 232, 0.15)',
          }}
        />

        {/* Menu Items */}
        <div className="space-y-1 relative z-10">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const hovered = hoveredIndex === index;

            return (
              <motion.div
                key={item.href}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                onMouseEnter={(e) => handleMouseEnter(index, e)}
                onMouseLeave={handleMouseLeave}
                style={{
                  x: magneticX,
                  y: magneticY,
                }}
              >
                <Link href={item.href}>
                  <motion.button
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group',
                      'relative overflow-hidden'
                    )}
                    style={{
                      color: active || hovered ? 'var(--admin-primary)' : 'var(--admin-gray-700)',
                      fontWeight: active ? 600 : 400,
                    }}
                    whileTap={{ scale: 0.95 }}
                    aria-current={active ? 'page' : undefined}
                    aria-label={`${item.title}: ${item.description}`}
                  >
                    {/* Icon with scale animation */}
                    <motion.div
                      animate={{
                        scale: active || hovered ? 1.1 : 1,
                        rotate: hovered ? 360 : 0,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 20,
                      }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </motion.div>

                    {/* Text with liquid flow */}
                    <motion.span
                      className="flex-1 text-left text-sm"
                      animate={{
                        x: hovered ? 4 : 0,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 25,
                      }}
                    >
                      {item.title}
                    </motion.span>

                    {/* Badge */}
                    {item.badge && (
                      <motion.span
                        className="px-2 py-0.5 text-xs rounded-full"
                        style={{
                          background: 'var(--admin-success-light)',
                          color: 'var(--admin-success)',
                        }}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        {item.badge}
                      </motion.span>
                    )}

                    {/* Hover shimmer effect */}
                    <AnimatePresence>
                      {hovered && (
                        <motion.div
                          className="absolute inset-0 pointer-events-none"
                          initial={{ x: '-100%', opacity: 0 }}
                          animate={{ x: '100%', opacity: [0, 0.5, 0] }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.6 }}
                          style={{
                            background:
                              'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                          }}
                        />
                      )}
                    </AnimatePresence>
                  </motion.button>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Help Section with Glassmorphism */}
      <motion.div
        className="mt-6 px-4 py-4 rounded-2xl"
        style={{
          backdropFilter: 'blur(20px)',
          background: 'rgba(255, 255, 255, 0.5)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="h-4 w-4" style={{ color: 'var(--admin-gray-600)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--admin-gray-900)' }}>
            Need Help?
          </h3>
        </div>
        <Link href="/admin/docs/guide">
          <motion.button
            className="w-full px-3 py-2 text-sm rounded-xl flex items-center gap-2"
            style={{
              background: 'rgba(26, 115, 232, 0.1)',
              color: 'var(--admin-primary)',
              border: '1px solid rgba(26, 115, 232, 0.2)',
            }}
            whileHover={{ scale: 1.02, boxShadow: '0 4px 12px rgba(26, 115, 232, 0.2)' }}
            whileTap={{ scale: 0.98 }}
          >
            <BookOpen className="h-3 w-3" />
            View Documentation
          </motion.button>
        </Link>
      </motion.div>
    </nav>
  );
}
