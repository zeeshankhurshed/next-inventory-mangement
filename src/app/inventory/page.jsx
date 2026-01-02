import DeleteProductForm from '../../components/DeleteProudctForm';
import Pagination from '../../components/Pagination';
import Sidebar from '../../components/Sidebar';
import { getCurrentUser } from '../../lib/getCurrentUser';
import { getPrismaClient } from '../../lib/prisma';
import React from 'react';


export default async function Inventory({ searchParams }) {
  // ✅ REQUIRED in Next.js 15
  const params = await searchParams;

  const q = (params.q ?? '').trim();
  const page = Math.max(1, Number(params.page) || 1);

  const pageSize = 7;
  const skip = (page - 1) * pageSize;

  const user = await getCurrentUser();
  const prisma = getPrismaClient();

  const where = {
    userId: user.id,
    ...(q
      ? {
          name: {
            contains: q,
            mode: 'insensitive',
          },
        }
      : {}),
  };

  const [totalCount, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: pageSize,
      skip,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar currentPath="/inventory" />

      <main className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900">Inventory</h2>
          <p className="text-sm text-gray-500">
            Manage your products and track inventory levels
          </p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <form className="flex gap-2" method="GET">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search products..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            <button className="bg-blue-600 text-white px-5 rounded-lg">
              Search
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-xs text-left">Name</th>
                <th className="px-6 py-3 text-xs text-left">SKU</th>
                <th className="px-6 py-3 text-xs text-left">Price</th>
                <th className="px-6 py-3 text-xs text-left">Quantity</th>
                <th className="px-6 py-3 text-xs text-left">Low Stock</th>
                <th className="px-6 py-3 text-xs text-left">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {items.length ? (
                items.map(product => (
                  <tr key={product.id}>
                    <td className="px-4 py-2 text-xs">{product.name}</td>
                    <td className="px-4 py-2 text-xs">{product.sku || '-'}</td>
                    <td className="px-4 py-2 text-xs">
                      ${Number(product.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-xs">{product.quantity}</td>
                    <td className="px-4 py-2 text-xs">
                      {product.lowStockAt ?? '-'}
                    </td>
                    <td className="px-4 py-2 text-xs">
                      <DeleteProductForm productId={product.id} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-500">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="border-t p-4">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                query={q}
                basePath="/inventory"
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
