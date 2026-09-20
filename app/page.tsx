"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Image from "next/image";
import CategoryMenu from "./components/CategoryMenu";
import { useSearch } from "./context/SearchContext";
import ProductCard from "./components/ProductCard";

type Product = {
  id: string;
  name: string;
  category: string;
  categorySlug?: string;
  price: number;
  stock: number;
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

function ProductSkeleton() {
  return (
    <main className="min-h-screen bg-slate-50 px-3 py-5 sm:px-4 md:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-[430px] rounded-[1.5rem] bg-slate-200 sm:h-[500px] md:h-[560px]" />
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          <div className="h-7 w-48 rounded bg-slate-200" />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-20 rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const { search } = useSearch();

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));

        if (!active) return;

        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Product, "id">),
        }));

        setProducts(data);
      } catch (error) {
        console.error("Failed to load products:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  const {
    dealProducts,
    featuredProducts,
    regularProducts,
    filteredCount,
  } = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const category = selectedCategory.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchSearch =
        keyword === "" ||
        product.name?.toLowerCase().includes(keyword) ||
        product.genericName?.toLowerCase().includes(keyword) ||
        product.company?.toLowerCase().includes(keyword) ||
        product.category?.toLowerCase().includes(keyword) ||
        product.strength?.toLowerCase().includes(keyword) ||
        product.model?.toLowerCase().includes(keyword) ||
        product.size?.toLowerCase().includes(keyword);

      const matchCategory =
        category === "" ||
        product.category?.toLowerCase() === category;

      return matchSearch && matchCategory;
    });

    return {
      dealProducts: filtered.filter(
        (product) => (product.discount ?? 0) >= 50 && !product.featured
      ),
      featuredProducts: filtered.filter((product) => product.featured),
      regularProducts: filtered.filter(
        (product) => !product.featured && (product.discount ?? 0) < 50
      ),
      filteredCount: filtered.length,
    };
  }, [products, search, selectedCategory]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (loading) {
    return <ProductSkeleton />;
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-gradient-to-b from-slate-50 via-slate-100 to-slate-50">
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-4 sm:py-6 md:px-6 md:py-8">
        {/* PREMIUM HERO */}
        <section className="relative mb-6 overflow-hidden rounded-[1.35rem] bg-gradient-to-br from-sky-700 via-cyan-600 to-teal-600 shadow-lg ring-1 ring-white/20 sm:mb-8 md:rounded-[2rem] md:shadow-2xl">
          <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-teal-300/10 blur-3xl" />

          <div className="relative grid items-center gap-5 px-4 py-6 sm:px-8 sm:py-9 md:gap-8 md:px-10 md:py-12 lg:grid-cols-2 lg:gap-12 lg:py-14">
            <div className="text-center text-white lg:text-left">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide backdrop-blur-md sm:px-4 sm:py-2 sm:text-xs md:text-sm">
                🏥 Trusted Healthcare Marketplace
              </span>

              <h1 className="mt-3 text-[1.75rem] font-extrabold leading-[1.1] tracking-tight sm:mt-5 sm:text-4xl md:text-5xl lg:text-6xl">
                Welcome to{" "}
                <span className="text-yellow-300">Sebaloy</span>
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-white/90 sm:mt-5 sm:text-base sm:leading-7 md:text-lg md:leading-8 lg:mx-0">
                Buy Medicines, Healthcare Products, Baby Care, Personal Care
                and Medical Devices with confidence from Bangladesh&apos;s
                healthcare marketplace.
              </p>

              <div className="mt-5 flex flex-col items-center gap-2.5 sm:mt-7 sm:flex-row sm:justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={() => scrollTo("products")}
                  className="w-full rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-sky-700 shadow-md transition hover:-translate-y-0.5 hover:bg-slate-100 active:scale-[0.98] sm:w-auto sm:px-6 sm:py-3 sm:text-base"
                >
                  Shop Now
                </button>

                <button
                  type="button"
                  onClick={() => scrollTo("about")}
                  className="w-full rounded-xl border border-white/80 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-sky-700 active:scale-[0.98] sm:w-auto sm:px-6 sm:py-3 sm:text-base"
                >
                  Learn More
                </button>
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-1.5 sm:mt-7 sm:gap-2 lg:justify-start">
                <span className="rounded-full border border-white/10 bg-white/15 px-2.5 py-1.5 text-[9px] backdrop-blur-sm sm:text-xs md:text-sm">
                  💊 Genuine Products
                </span>
                <span className="rounded-full border border-white/10 bg-white/15 px-2.5 py-1.5 text-[9px] backdrop-blur-sm sm:text-xs md:text-sm">
                  🚚 Fast Delivery
                </span>
                <span className="rounded-full border border-white/10 bg-white/15 px-2.5 py-1.5 text-[9px] backdrop-blur-sm sm:text-xs md:text-sm">
                  📞 Expert Support
                </span>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[270px] sm:max-w-md lg:max-w-xl">
                <Image
                  src="/images/hero-banner.png"
                  alt="Sebaloy Healthcare Marketplace"
                  width={900}
                  height={700}
                  priority
                  sizes="(max-width: 640px) 270px, (max-width: 1024px) 448px, 576px"
                  className="h-auto w-full object-contain drop-shadow-xl md:drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORY */}
        <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:p-6 md:mb-10 md:rounded-3xl md:p-8">
          <CategoryMenu
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </section>

        {/* PRODUCTS */}
        <section id="products" className="scroll-mt-24">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between md:mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600">
                Explore our collection
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {selectedCategory || "Shop Products"}
              </h2>
            </div>

            <div className="text-sm font-medium text-slate-500">
              {filteredCount} {filteredCount === 1 ? "product" : "products"}
              {search.trim() && (
                <span className="ml-1">
                  for &quot;{search.trim()}&quot;
                </span>
              )}
            </div>
          </div>

          {dealProducts.length > 0 && (
            <section className="mb-7 md:mb-10">
              <div className="mb-3 flex items-center justify-between gap-3 md:mb-4">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 md:text-2xl">
                  💸 Today&apos;s Deals
                </h2>
              </div>
              <ProductCard products={dealProducts} />
            </section>
          )}

          {featuredProducts.length > 0 && (
            <section className="mb-7 md:mb-10">
              <h2 className="mb-3 text-xl font-extrabold tracking-tight text-slate-900 md:mb-4 md:text-2xl">
                ⭐ Featured Products
              </h2>
              <ProductCard products={featuredProducts} />
            </section>
          )}

          {regularProducts.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-extrabold tracking-tight text-slate-900 md:mb-4 md:text-2xl">
                All Products
              </h2>
              <ProductCard products={regularProducts} />
            </section>
          )}

          {filteredCount === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center shadow-sm">
              <div className="text-4xl">🔎</div>
              <h3 className="mt-3 text-lg font-bold text-slate-800">
                No products found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term or select a different category.
              </p>
              {(search.trim() || selectedCategory) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="mt-5 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700"
                >
                  View All Products
                </button>
              )}
            </div>
          )}
        </section>

        {/* ABOUT */}
        <section
          id="about"
          className="mt-10 scroll-mt-24 rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-md sm:p-6 md:mt-14 md:rounded-3xl md:p-8 md:shadow-lg"
        >
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">
              About Sebaloy
            </span>

            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
              Healthcare Shopping Made Simple
            </h2>

            <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base md:text-lg md:leading-8">
              Sebaloy is Bangladesh&apos;s online healthcare marketplace. We
              provide medicines, healthcare products, baby &amp; mom care,
              personal care, wellness products and medical devices from
              trusted manufacturers and suppliers.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3 md:mt-10 md:gap-6">
              <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4 md:p-6">
                <div className="text-4xl" aria-hidden="true">
                  💊
                </div>
                <h3 className="mt-3 font-bold text-slate-800">
                  Genuine Products
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Quality-focused product sourcing.
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 md:p-6">
                <div className="text-4xl" aria-hidden="true">
                  🚚
                </div>
                <h3 className="mt-3 font-bold text-slate-800">
                  Fast Delivery
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Convenient delivery experience.
                </p>
              </div>

              <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4 md:p-6">
                <div className="text-4xl" aria-hidden="true">
                  📞
                </div>
                <h3 className="mt-3 font-bold text-slate-800">
                  Customer Support
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Support when you need it.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
