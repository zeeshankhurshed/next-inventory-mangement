'use client';

import { BarChart3, Package, Plus, Settings } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { name: 'Inventory', href: '/inventory', icon: Package },
  { name: 'Add Product', href: '/add-product', icon: Plus },
  { name: 'Settings', href: '/settings', icon: Settings },
];


export default function Sidebar({ currentPath = '/dashboard' }) {
  const { data: session } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login'); // redirect to login after sign out
  };

  return (
    <div className="fixed left-0 top-0 bg-gray-900 text-white w-64 min-h-screen p-6 z-10 flex flex-col justify-between">
      {/* Logo / Header */}
      <div>
        <div className="flex items-center space-x-2 mb-8">
          <BarChart3 className="w-7 h-7 text-purple-400" />
          <span className="text-sm font-semibold">Inventory Management</span>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Inventory</h3>

          {navigation.map((item) => {
            const isActive = currentPath === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-purple-100 text-gray-800'
                    : 'hover:bg-gray-800 text-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User info & Sign out */}
      <div className="border-t border-gray-700 pt-4">
        <p className="text-xs text-gray-100 mb-2">
          Welcome, {session?.user?.name || 'User'}
        </p>
        <p className="text-xs text-gray-400 mb-2">{session?.user?.email}</p>
        <button
          onClick={handleSignOut}
          className="w-full bg-rose-500 hover:bg-rose-600 text-white p-2 rounded-lg text-xs transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
