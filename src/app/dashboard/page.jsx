import ProductsChart from "../../components/ProductsChart";
import Sidebar from "../../components/Sidebar";
import { getCurrentUser } from "../../lib/getCurrentUser";
import { getPrismaClient } from "../../lib/prisma";
import { TrendingUp } from "lucide-react";
import React from "react";

export default async function Dashboard() {
  const user = await getCurrentUser();
  const userId = user.id;
  const prisma = getPrismaClient();

  const [totalProducts, lowStock, recent, allProducts] = await Promise.all([
    prisma.product.count({ where: { userId } }),
    prisma.product.count({
      where: { userId, quantity: { lt: 10 } },
    }),
    prisma.product.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.product.findMany({
      where: { userId },
      select: { price: true, quantity: true },
    }),
  ]);

  const totalValue = allProducts.reduce(
    (sum, p) => sum + Number(p.price) * Number(p.quantity),
    0
  );

  const now = new Date();
  const weeklyProductsData = [];

  for (let i = 11; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - i * 7);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weeklyProducts = await prisma.product.count({
      where: { createdAt: { gte: weekStart, lt: weekEnd } },
    });

    weeklyProductsData.push({
      week: weekStart.toLocaleDateString(),
      products: weeklyProducts,
    });
  }

  const inStockCount = allProducts.filter(p => p.quantity > 5).length;
  const lowStockCount = allProducts.filter(p => p.quantity <= 5 && p.quantity >= 1).length;
  const outOfStockCount = allProducts.filter(p => p.quantity === 0).length;

  const inStockPercentage = totalProducts
    ? Math.round((inStockCount / totalProducts) * 100)
    : 0;
  const lowStockPercentage = totalProducts
    ? Math.round((lowStockCount / totalProducts) * 100)
    : 0;
  const outOfStockPercentage = totalProducts
    ? Math.round((outOfStockCount / totalProducts) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="ml-64 p-4 h-screen overflow-y-auto">

        <div className="mb-2">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, <span className="font-semibold">{user.name}</span>
          </p>
           </div>

          <div className="flex flex-col lg:flex-row gap-8 my-4">
            {/* Key Metrics */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 flex-1 h-56">
              <h2 className="text-lg font-semibold mb-6">Key Metrics</h2>

              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <h2 className="text-3xl font-bold">{totalProducts}</h2>
                  <p className="text-sm text-gray-600">Total Products</p>
                  <div className="flex justify-center items-center text-green-600 text-xs">
                    +{totalProducts} <TrendingUp className="w-3 h-3 ml-1" />
                  </div>
                </div>

                <div className="text-center">
                  <h2 className="text-3xl font-bold">{totalValue.toFixed(0)}</h2>
                  <p className="text-sm text-gray-600">Total Value</p>
                  <div className="flex justify-center items-center text-green-600 text-xs">
                    +{totalValue.toFixed(0)} <TrendingUp className="w-3 h-3 ml-1" />
                  </div>
                </div>

                <div className="text-center">
                  <h2 className="text-3xl font-bold">{lowStock}</h2>
                  <p className="text-sm text-gray-600">Low Stock</p>
                  <div className="flex justify-center items-center text-green-600 text-xs">
                    +{lowStock} <TrendingUp className="w-3 h-3 ml-1" />
                  </div>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 flex-1 h-56">
              <h2 className="text-lg font-semibold mb-4">
                New products per week
              </h2>
              <div className="h-48">
                <ProductsChart data={weeklyProductsData} />
              </div>
            </div>
          </div>
       

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 ">
          {/* Stock Level */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 h-64">
            <h2 className="text-lg font-semibold ">Stock Level</h2>

            {recent.map((product, key) => {
              let stockLevel = 4;
              if (product.quantity === 0) stockLevel = 0;
              else if (product.quantity <= 5) stockLevel = 1;
              else if (product.quantity <= 10) stockLevel = 2;
              else if (product.quantity <= 20) stockLevel = 3;

              const colors = [
                "bg-red-500 text-red-600",
                "bg-yellow-500 text-yellow-600",
                "bg-green-500 text-green-600",
                "bg-blue-500 text-blue-600",
                "bg-purple-500 text-purple-600",
              ];

              return (
                <div key={key} className="flex items-center justify-between p-2">
                  <div className="flex items-center space-x-3">
                    <span className={`w-3 h-3 ${colors[stockLevel].split(" ")[0]} rounded-full`} />
                    <span className="font-medium">{product.name}</span>
                  </div>
                  <span className={`text-xs font-medium ${colors[stockLevel].split(" ")[1]}`}>
                    {product.quantity} units
                  </span>
                </div>
              );
            })}
          </div>

          {/* Efficiency */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 h-64">
            <h2 className="text-lg font-semibold mb-6">Efficiency</h2>

            <div className="flex justify-center">
              <div className="relative w-28 h-28 rounded-full flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200" />
                <div
                  className="absolute inset-0 rounded-full border-8 border-purple-600"
                  style={{
                    clipPath:
                      "polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 50%)",
                  }}
                />
                <div className="text-center z-10">
                  <div className="text-xl font-bold">{inStockPercentage}%</div>
                  <div className="text-xs text-gray-600">In Stock</div>
                </div>
              </div>
            </div>

            <div className="  text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-200 rounded-full" />
                <span>In Stock ({inStockPercentage}%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-600 rounded-full" />
                <span>Low Stock ({lowStockPercentage}%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-200 rounded-full" />
                <span>Out of Stock ({outOfStockPercentage}%)</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
