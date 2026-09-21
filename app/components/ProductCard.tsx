"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

type Product = {
  id: string;
  name: string;
  category: string;
  categorySlug?: string;
  price: number;
  stock?: number;
  imageUrl?: string;
  featured?: boolean;
  company?: string;
  genericName?: string;
  strength?: string;
  size?: string;
  pharmacology: string;
  indication: string;
  dosage: string;
  administration: string;
  sideEffects: string;
  precautions: string;
  pregnancyLactation: string;
  drugInteraction: string;
  storage: string;
  brand?: string;
  model?: string;
  warranty?: string;
  stripsPerBox?: string;
  tabletsPerStrip?: string;
  unitType?: string;
  discount?: number;
  homeSampleCollection?: boolean;
};

type ProductCardPageProps = {
  products: Product[];
};

const normalizeCategory = (category?: string) =>
  (category || "").trim().toLowerCase();

const isLabTestCategory = (
  category?: string,
  categorySlug?: string
) => {
  const value = normalizeCategory(category);
  const slug = normalizeCategory(categorySlug);
  const compact = value.replace(/[^a-z]/g, "");

  return (
    value.includes("lab test") ||
    slug.includes("lab-test") ||
    compact === "labtest" ||
    compact === "labtests"
  );
};

const isMedicine = (category?: string) =>
  normalizeCategory(category) === "medicine";

const isBabyMomOrHealthcare = (category?: string) => {
  const value = normalizeCategory(category);

  return (
    value === "baby & mom care" ||
    value === "baby & mom" ||
    value === "healthcare"
  );
};

const isMedicalDevice = (category?: string) => {
  const value = normalizeCategory(category);

  return value === "medical device" || value === "medical devices";
};

const getMedicinePackText = (product: Product) => {
  if (
    product.stripsPerBox?.trim() &&
    product.tabletsPerStrip?.trim()
  ) {
    return `${product.stripsPerBox.trim()} × ${product.tabletsPerStrip.trim()} Tablets`;
  }

  if (product.size?.trim()) {
    return `${product.size.trim()}${
      product.unitType ? ` ${product.unitType}` : ""
    }`;
  }

  return "";
};

export default function ProductCardPage({
  products,
}: ProductCardPageProps) {
  const router = useRouter();

  const goToProductDetails = (
    productId: string,
    event?: MouseEvent
  ) => {
    event?.stopPropagation();
    router.push(`/product/${productId}`);
  };

  return (
    <div
      id="products"
      className="
        grid
        grid-cols-2
        gap-2.5
        sm:gap-4
        md:grid-cols-3
        lg:grid-cols-4
        xl:gap-5
      "
    >
      {products.map((product) => {
        const discount = Math.max(0, Number(product.discount) || 0);
        const price = Number(product.price) || 0;
        const stock = Number(product.stock ?? 0) || 0;

        const finalPrice = Math.round(
          price - (price * discount) / 100
        );

        const savings = Math.round(
          (price * discount) / 100
        );

        const labTest = isLabTestCategory(product.category, product.categorySlug);
        const isOutOfStock = !labTest && stock <= 0;
        const isLowStock = !labTest && stock > 0 && stock <= 10;

        const medicinePack = isMedicine(product.category)
          ? getMedicinePackText(product)
          : "";

        const categorySize = isBabyMomOrHealthcare(
          product.category
        )
          ? product.size?.trim()
          : "";

        const deviceModel = isMedicalDevice(product.category)
          ? product.model?.trim()
          : "";

        return (
          <article
            key={product.id}
            onClick={() =>
              goToProductDetails(product.id)
            }
            className="
              group
              flex
              h-full
              min-w-0
              cursor-pointer
              flex-col
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              transition-all
              duration-300
              hover:-translate-y-1
              hover:border-sky-200
              hover:shadow-xl
              hover:shadow-slate-200/60
              max-md:rounded-xl
              max-md:hover:translate-y-0
            "
          >
            {/* =====================================================
                IMAGE AREA
            ====================================================== */}
            <div
              className="
                relative
                aspect-square
                w-full
                overflow-hidden
                bg-gradient-to-b
                from-white
                via-white
                to-slate-50
                sm:aspect-[4/3]
              "
            >
              {/* Discount */}
              {discount > 0 && (
                <span
                  className="
                    absolute
                    left-2
                    top-2
                    z-10
                    rounded-full
                    bg-red-500
                    px-2
                    py-1
                    text-[8px]
                    font-extrabold
                    text-white
                    shadow-sm
                    sm:left-3
                    sm:top-3
                    sm:text-[10px]
                  "
                >
                  {discount}% OFF
                </span>
              )}

              {/* Featured */}
              {product.featured && (
                <span
                  className="
                    absolute
                    right-2
                    top-2
                    z-10
                    rounded-full
                    border
                    border-amber-200
                    bg-amber-50
                    px-2
                    py-1
                    text-[8px]
                    font-bold
                    text-amber-700
                    shadow-sm
                    sm:right-3
                    sm:top-3
                    sm:text-[10px]
                  "
                >
                  ⭐ Featured
                </span>
              )}

              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="
                    h-full
                    w-full
                    object-contain
                    p-3
                    transition-transform
                    duration-500
                    group-hover:scale-[1.04]
                    sm:p-5
                    md:p-6
                  "
                  sizes="
                    (max-width: 639px) 46vw,
                    (max-width: 1023px) 30vw,
                    23vw
                  "
                />
              ) : (
                <div
                  className="
                    flex
                    h-full
                    items-center
                    justify-center
                    text-center
                    text-[10px]
                    font-medium
                    text-slate-400
                    sm:text-xs
                  "
                >
                  Product Image
                </div>
              )}

              {/* =================================================
                  CATEGORY-SPECIFIC SPECIFICATION
              ================================================== */}
              {(medicinePack ||
                categorySize ||
                deviceModel) && (
                <div
                  className="
                    absolute
                    bottom-2
                    left-2
                    z-10
                    max-w-[82%]
                    rounded-lg
                    border
                    border-white/80
                    bg-white/90
                    px-2
                    py-1
                    shadow-sm
                    backdrop-blur-sm
                    sm:bottom-3
                    sm:left-3
                    sm:rounded-xl
                    sm:px-2.5
                    sm:py-1.5
                  "
                >
                  {medicinePack && (
                    <>
                      {product.strength?.trim() && (
                        <p className="text-[9px] font-extrabold leading-tight text-slate-800 sm:text-xs">
                          {product.strength}
                        </p>
                      )}

                      <p className="mt-0.5 text-[8px] font-medium leading-tight text-slate-500 sm:text-[10px]">
                        {medicinePack}
                      </p>
                    </>
                  )}

                  {!medicinePack && categorySize && (
                    <p className="text-[9px] font-extrabold leading-tight text-slate-800 sm:text-xs">
                      {categorySize}
                    </p>
                  )}

                  {!medicinePack && !categorySize && deviceModel && (
                    <p className="text-[9px] font-extrabold leading-tight text-slate-800 sm:text-xs">
                      Model: {deviceModel}
                    </p>
                  )}
                </div>
              )}

              {/* Out of stock overlay — PRODUCTS ONLY, never Lab Test services */}
              {!labTest && isOutOfStock && (
                <div
                  className="
                    absolute
                    inset-0
                    z-20
                    flex
                    items-center
                    justify-center
                    bg-white/65
                    backdrop-blur-[1px]
                  "
                >
                  <span className="rounded-full bg-slate-900/85 px-3 py-1.5 text-[9px] font-bold text-white sm:text-xs">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* =====================================================
                CONTENT
            ====================================================== */}
            <div
              className="
                flex
                flex-1
                flex-col
                p-2.5
                sm:p-3.5
                md:p-4
              "
            >
              {/* Category */}
              <p
                className="
                  mb-1
                  truncate
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-wide
                  text-sky-600
                  sm:text-[9px]
                  md:text-[10px]
                "
              >
                {product.category}
              </p>

              {/* Product name */}
              <h2
                className="
                  line-clamp-2
                  min-h-[32px]
                  text-[11px]
                  font-extrabold
                  leading-[1.4]
                  text-slate-900
                  sm:min-h-[40px]
                  sm:text-[13px]
                  md:min-h-[44px]
                  md:text-sm
                "
              >
                {product.name}
              </h2>

              {/* Generic */}
              {isMedicine(product.category) &&
                product.genericName?.trim() && (
                  <p
                    className="
                      mt-1
                      line-clamp-1
                      text-[9px]
                      font-medium
                      leading-tight
                      text-slate-500
                      sm:text-[10px]
                      md:text-xs
                    "
                  >
                    {product.genericName}
                    {product.strength?.trim() &&
                      ` • ${product.strength}`}
                  </p>
                )}

              {/* Company */}
              {product.company?.trim() && (
                <p
                  className="
                    mt-1
                    line-clamp-1
                    text-[9px]
                    font-medium
                    text-slate-500
                    sm:text-[10px]
                    md:text-xs
                  "
                >
                  {product.company}
                </p>
              )}

              {/* Brand */}
              {product.brand?.trim() && (
                <p
                  className="
                    mt-1
                    hidden
                    line-clamp-1
                    text-[10px]
                    font-medium
                    text-slate-500
                    md:block
                  "
                >
                  Brand: {product.brand}
                </p>
              )}

              {/* Model */}
              {product.model?.trim() && (
                <p
                  className="
                    mt-1
                    hidden
                    line-clamp-1
                    text-[10px]
                    font-medium
                    text-slate-500
                    md:block
                  "
                >
                  Model:{" "}
                  <span className="font-semibold text-slate-700">
                    {product.model}
                  </span>
                </p>
              )}

              {/* Rating */}
              <div className="mt-1.5 flex items-center gap-1 sm:mt-2">
                <span
                  aria-label="4.8 out of 5 stars"
                  className="text-[9px] tracking-tight text-amber-400 sm:text-xs"
                >
                  ★★★★★
                </span>

                <span className="text-[8px] font-medium text-slate-400 sm:text-[10px]">
                  4.8
                </span>
              </div>

              {/* =================================================
                  PRICE
              ================================================== */}
              <div
                className="
                  mt-2
                  min-h-[54px]
                  sm:mt-3
                  sm:min-h-[60px]
                "
              >
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span
                    className="
                      text-base
                      font-extrabold
                      text-sky-700
                      sm:text-lg
                      md:text-xl
                    "
                  >
                    ৳ {finalPrice.toLocaleString("en-BD")}
                  </span>

                  {discount > 0 && (
                    <span className="text-[9px] text-slate-400 line-through sm:text-xs">
                      ৳ {price.toLocaleString("en-BD")}
                    </span>
                  )}
                </div>

                {discount > 0 && (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-red-50 px-1.5 py-0.5 text-[8px] font-bold text-red-600 sm:px-2 sm:text-[9px]">
                      {discount}% OFF
                    </span>

                    <span className="text-[8px] font-semibold text-emerald-600 sm:text-[10px]">
                      Save ৳ {savings.toLocaleString("en-BD")}
                    </span>
                  </div>
                )}
              </div>

              {/* =================================================
                  LAB TEST
              ================================================== */}
              {labTest ? (
                <>
                  <div className="mt-2 flex flex-wrap gap-1 sm:mt-3 sm:gap-1.5">
                    <span className="rounded-full bg-blue-50 px-1.5 py-1 text-[8px] font-semibold text-blue-700 sm:px-2 sm:text-[9px]">
                      🧪 Professional Testing
                    </span>

                    <span className="rounded-full bg-teal-50 px-1.5 py-1 text-[8px] font-semibold text-teal-700 sm:px-2 sm:text-[9px]">
                      ✓ Verified Laboratory
                    </span>

                    {product.homeSampleCollection && (
                      <span className="rounded-full bg-emerald-50 px-1.5 py-1 text-[8px] font-semibold text-emerald-700 sm:px-2 sm:text-[9px]">
                        🏠 Home Collection
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-3 sm:pt-4">
                    <button
                      type="button"
                      onClick={(event) =>
                        goToProductDetails(
                          product.id,
                          event
                        )
                      }
                      className="
                        w-full
                        rounded-xl
                        bg-sky-600
                        py-2.5
                        text-[10px]
                        font-extrabold
                        text-white
                        shadow-sm
                        transition-all
                        hover:bg-sky-700
                        hover:shadow-md
                        sm:py-3
                        sm:text-xs
                      "
                    >
                      🧪 Book Test
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* =================================================
                      PRODUCT STATUS
                  ================================================== */}
                  <div
                    className="
                      mt-2
                      flex
                      min-h-[22px]
                      flex-wrap
                      items-center
                      gap-1
                      sm:mt-3
                      sm:gap-1.5
                    "
                  >
                    <span className="rounded-full border border-sky-100 bg-sky-50 px-1.5 py-1 text-[8px] font-semibold text-sky-700 sm:px-2 sm:text-[9px]">
                      🚚 Quick Delivery
                    </span>

                    <span className="rounded-full border border-emerald-100 bg-emerald-50 px-1.5 py-1 text-[8px] font-semibold text-emerald-700 sm:px-2 sm:text-[9px]">
                      ✓ Genuine
                    </span>

                    {isLowStock ? (
                      <span className="text-[8px] font-bold text-amber-600 sm:text-[9px]">
                        Only {stock} left
                      </span>
                    ) : stock > 10 ? (
                      <span className="text-[8px] font-bold text-emerald-600 sm:text-[9px]">
                        ✓ In Stock
                      </span>
                    ) : (
                      <span className="text-[8px] font-bold text-red-600 sm:text-[9px]">
                        × Out of Stock
                      </span>
                    )}
                  </div>

                  {/* =================================================
                      ACTION BUTTONS

                      IMPORTANT:
                      Product Card থেকে Cart/Checkout করা হচ্ছে না।
                      দুই button-ই Product Details Page-এ যাবে।
                  ================================================== */}
                  <div
                    className="
                      mt-auto
                      grid
                      grid-cols-2
                      gap-1.5
                      pt-3
                      sm:gap-2
                      sm:pt-4
                    "
                  >
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(event) =>
                        goToProductDetails(
                          product.id,
                          event
                        )
                      }
                      className={`
                        rounded-xl
                        py-2.5
                        text-[9px]
                        font-extrabold
                        text-white
                        shadow-sm
                        transition-all
                        duration-300
                        sm:py-3
                        sm:text-xs
                        ${
                          isOutOfStock
                            ? "cursor-not-allowed bg-slate-300"
                            : "bg-teal-600 hover:bg-teal-700 hover:shadow-md"
                        }
                      `}
                    >
                      Add to Cart
                    </button>

                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(event) =>
                        goToProductDetails(
                          product.id,
                          event
                        )
                      }
                      className={`
                        rounded-xl
                        py-2.5
                        text-[9px]
                        font-extrabold
                        text-white
                        shadow-sm
                        transition-all
                        duration-300
                        sm:py-3
                        sm:text-xs
                        ${
                          isOutOfStock
                            ? "cursor-not-allowed bg-slate-300"
                            : "bg-orange-500 hover:bg-orange-600 hover:shadow-md"
                        }
                      `}
                    >
                      Buy Now
                    </button>
                  </div>
                </>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
