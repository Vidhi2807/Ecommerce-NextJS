import Link from "next/link";

export default function TermsPage() {
  const sections = [
    {
      title: "1. Storefront & Pricing",
      body: "All prices listed on LUXORA are in Indian Rupees (₹) and inclusive of applicable taxes. Orders are validated server-side against live inventory and catalog pricing at checkout.",
    },
    {
      title: "2. Cash on Delivery (COD) & Shipping",
      body: "LUXORA currently operates exclusively with Cash on Delivery (COD). Orders totaling ₹999 or more qualify for complimentary express shipping; orders below ₹999 carry a standard ₹79 delivery fee.",
    },
    {
      title: "3. Cancellations",
      body: "Customers may cancel an order directly from their Order Details page while the order status is PENDING or CONFIRMED by providing a cancellation reason. Once shipped, orders cannot be cancelled.",
    },
    {
      title: "4. 7-Day Returns",
      body: "Delivered items may be requested for return within 7 calendar days of delivery, provided the item is unused and in original packaging. All return requests are reviewed by our studio operations team.",
    },
    {
      title: "5. Verified Customer Reviews",
      body: "To preserve authentic feedback, reviews may only be submitted by customers who have received a DELIVERED order containing that product (one review per customer per product).",
    },
    {
      title: "6. Privacy & Security",
      body: "Passwords are encrypted with bcrypt, and authentication sessions are secured via Auth.js. Delivery addresses are used solely for order fulfillment.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-[#E9E7E1] pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Legal &amp; Policies
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-[#77736D]">Last updated: December 2026</p>
      </div>

      <div className="space-y-6">
        {sections.map((sec) => (
          <section
            key={sec.title}
            className="rounded-3xl border border-[#E9E7E1] bg-white p-6 space-y-2"
          >
            <h2 className="text-base font-extrabold text-[#171717]">{sec.title}</h2>
            <p className="text-sm leading-relaxed text-[#77736D]">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="pt-2">
        <Link
          href="/contact"
          className="inline-flex items-center rounded-full bg-[#171717] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#FF623D] transition-colors"
        >
          Contact Concierge
        </Link>
      </div>
    </div>
  );
}
