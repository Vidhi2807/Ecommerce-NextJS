import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetailsClient } from "@/components/store/ProductDetailsClient";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { getSessionUser } from "@/lib/auth-helpers";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import {
  getProductByIdOrSlug,
  getRelatedProducts,
  slugify,
} from "@/lib/services/product.service";
import { getProductReviewsService } from "@/lib/services/review.service";
import Product from "@/models/Product";

export const revalidate = 60;

export async function generateStaticParams() {
  if (!isDatabaseConfigured()) return [];
  try {
    await connectToDatabase();
    const products = await Product.find({ isActive: true }).select("_id").limit(50).lean();
    return products.map((p) => ({ id: p._id.toString() }));
  } catch {
    return [];
  }
}

type Params = Promise<{ id: string }>;

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id, false);
  if (!product) {
    notFound();
  }

  const sessionUser = await getSessionUser();
  const [reviewData, relatedProducts] = await Promise.all([
    getProductReviewsService(product._id, sessionUser?.id),
    getRelatedProducts(product, 4),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-20">
      <div>
        <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#77736D]">
          <Link href="/" className="hover:text-[#171717]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="hover:text-[#171717]">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/categories/${slugify(product.category)}`}
            className="hover:text-[#171717]"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="max-w-xs truncate font-semibold text-[#171717]">
            {product.name}
          </span>
        </nav>

        <ProductDetailsClient product={product} />
      </div>

      <ProductReviewsSection
        productId={product._id}
        initialReviews={reviewData.reviews}
        canReview={reviewData.canReview}
        currentUserId={sessionUser?.id}
      />

      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E9E7E1] pt-14">
          <div className="mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
              Complementary Pieces
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#171717] sm:text-3xl">
              You May Also Appreciate
            </h2>
          </div>
          <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
