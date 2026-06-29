"use client";

import Image from "next/image";
import { getImageUrl, formatPrice } from "@/lib/utils";

interface TopProduct {
  name: string;
  sold_count: number;
  price: number;
  thumbnail_url: string | null;
}

interface TopProductsProps {
  products: TopProduct[];
}

export function TopProducts({ products }: TopProductsProps) {
  const maxSold = Math.max(...products.map((p) => p.sold_count || 0), 1);

  return (
    <div className="glass-card rounded-2xl p-5 h-full">
      <div className="mb-5">
        <h3 className="font-bold">Top Products</h3>
        <p className="text-sm text-muted-foreground">By units sold</p>
      </div>

      <div className="space-y-4">
        {products.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No products yet
          </p>
        ) : (
          products.map((product, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                <Image
                  src={getImageUrl(product.thumbnail_url)}
                  alt={product.name}
                  width={40}
                  height={40}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-red rounded-full transition-all duration-700"
                      style={{
                        width: `${((product.sold_count || 0) / maxSold) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {product.sold_count || 0} sold
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
