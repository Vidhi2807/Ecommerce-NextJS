import Link from "next/link";
import { Edit3, Plus, Search } from "lucide-react";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { QuickProductControls } from "@/components/admin/QuickProductControls";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatCurrency } from "@/lib/pricing";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ search?: string; category?: string; page?: string }>;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const result = await listProducts({
    search: sp.search,
    category: sp.category,
    page: sp.page ? Number(sp.page) : 1,
    limit: 24,
    includeInactive: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#E9E7E1] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
            Catalog Studio
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-[#171717]">
            Products ({result.total})
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#171717] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Product
        </Link>
      </div>

      {/* Search & Category Filter */}
      <form className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
          <input
            type="search"
            name="search"
            defaultValue={sp.search ?? ""}
            placeholder="Search by product or brand..."
            className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-2.5 pl-10 pr-4 text-sm focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          name="category"
          defaultValue={sp.category ?? ""}
          className="rounded-full border border-[#E9E7E1] bg-white px-4 py-2.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
        >
          <option value="">All Categories</option>
          {result.facets.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-full bg-[#171717] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF623D]"
        >
          Filter
        </button>
      </form>

      {/* Mobile Product Cards */}
      <div className="space-y-4 md:hidden">
        {result.products.length === 0 ? (
          <div className="rounded-2xl border border-[#E9E7E1] bg-white px-4 py-10 text-center text-sm text-[#77736D]">
            No products found in MongoDB. Run <code className="font-mono">npm run seed</code> or add a product above.
          </div>
        ) : (
          result.products.map((product) => (
            <div
              key={product._id}
              className="rounded-2xl border border-[#E9E7E1] bg-white p-4 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F7F5F0]">
                  <SafeImage
                    src={product.images[0] || "/images/product-placeholder.svg"}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[#171717]">{product.name}</p>
                  <p className="text-xs text-[#77736D]">
                    {product.brand} • {product.category}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-[#171717]">
                      {formatCurrency(product.price)}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="text-xs text-[#77736D] line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <QuickProductControls
                productId={product._id}
                initialStock={product.stock}
                isActive={product.isActive}
                isFeatured={product.isFeatured}
                isNewArrival={product.isNewArrival}
              />

              <div className="flex items-center justify-end gap-2 border-t border-[#E9E7E1] pt-3">
                <Link
                  href={`/admin/products/${product._id}/edit`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] px-3.5 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Link>
                <DeleteProductButton
                  productId={product._id}
                  productName={product.name}
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E9E7E1] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E9E7E1] bg-[#F7F5F0] text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock &amp; Flags</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E7E1]">
              {result.products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#77736D]">
                    No products found in MongoDB. Run <code className="font-mono">npm run seed</code> or add a product above.
                  </td>
                </tr>
              ) : (
                result.products.map((product) => (
                  <tr key={product._id} className="hover:bg-[#F7F5F0]/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#F7F5F0]">
                          <SafeImage
                            src={product.images[0] || "/images/product-placeholder.svg"}
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-bold text-[#171717]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#77736D]">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#77736D]">
                      <span className="font-semibold text-[#171717]">{product.category}</span>
                      <span className="block">{product.subCategory}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-[#171717]">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="block text-[11px] text-[#77736D] line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <QuickProductControls
                        productId={product._id}
                        initialStock={product.stock}
                        isActive={product.isActive}
                        isFeatured={product.isFeatured}
                        isNewArrival={product.isNewArrival}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product._id}/edit`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E9E7E1] px-3 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <DeleteProductButton
                          productId={product._id}
                          productName={product.name}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
