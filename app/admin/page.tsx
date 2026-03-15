'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, ShoppingCart, FileText, TrendingUp, Users, Download } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    products: 0,
    downloads: 0
  });
  const [adminType, setAdminType] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    try {
      // This would normally fetch from your API
      setStats({
        totalOrders: 45,
        pendingOrders: 12,
        products: 150,
        downloads: 28
      });
    } catch (error) {
      console.error('Failed to load stats');
    }
  }, []);

  useEffect(() => {
    loadStats();
    if (typeof window !== "undefined") {
      setAdminType(sessionStorage.getItem("adminType"));
    }
  }, [loadStats]);

  const quickLinks = [
    { title: 'Home Page', href: '/admin/home', icon: FileText, description: 'Edit hero & features' },
    { title: 'Products', href: '/admin/products', icon: Package, description: 'Manage catalog' },
    { title: 'Orders', href: '/admin/orders', icon: ShoppingCart, description: 'View orders' },
    { title: 'Services', href: '/admin/services', icon: TrendingUp, description: 'Manage services' },
    { title: 'About Us', href: '/admin/about', icon: Users, description: 'Company info' },
    { title: 'Downloads', href: '/admin/downloads', icon: Download, description: 'File manager' },
  ];

  return (
    <div className="space-y-6 bg-white min-h-screen p-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          {adminType && (
            <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {adminType.replace(/_/g, " ")}
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1">Welcome to your admin control panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border border-border shadow-none">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.totalOrders}</p>
              </div>
              <div className="w-10 h-10 bg-muted/30 rounded-md flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Orders</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.pendingOrders}</p>
              </div>
              <div className="w-10 h-10 bg-muted/30 rounded-md flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.products}</p>
              </div>
              <div className="w-10 h-10 bg-muted/30 rounded-md flex items-center justify-center">
                <Package className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Downloads</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.downloads}</p>
              </div>
              <div className="w-10 h-10 bg-muted/30 rounded-md flex items-center justify-center">
                <Download className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Quick Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Card className="border border-border/60 bg-muted/20 shadow-none hover:border-border transition-colors cursor-pointer">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-border/60">
                        <link.icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{link.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{link.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
