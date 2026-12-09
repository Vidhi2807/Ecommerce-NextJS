import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProductByIdOrSlug } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function AdminEditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id, true);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Edit: {product.name}
        </h1>
      </div>

      <ProductForm initialProduct={product} />
    </div>
  );
}
