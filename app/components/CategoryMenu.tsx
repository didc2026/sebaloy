"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
  status: boolean;
};

type CategoryMenuProps = {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
};

function getCategoryIcon(category: Category): string {
  if (category.icon?.trim()) {
    return category.icon;
  }

  const name = category.name.toLowerCase();

  if (name.includes("medicine")) return "💊";
  if (name.includes("healthcare")) return "🏥";
  if (name.includes("medical device")) return "🩺";
  if (name.includes("lab")) return "🧪";
  if (name.includes("baby") || name.includes("mom")) return "👶";
  if (name.includes("nutrition")) return "🌿";
  if (name.includes("personal care")) return "🧴";
  if (name.includes("animal") || name.includes("feed")) return "🐾";

  return "🛍️";
}

export default function CategoryMenu({
  selectedCategory,
  onSelectCategory,
}: CategoryMenuProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const q = query(
          collection(db, "categories"),
          where("status", "==", true),
          orderBy("sortOrder", "asc")
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Category, "id">),
        }));

        setCategories(data);
      } catch (error) {
        console.error("Error loading categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <section className="w-full py-4">
        <div className="flex items-center justify-center py-8">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-slate-200 border-t-sky-600" />
        </div>
      </section>
    );
  }

  return (
    <section className="w-full">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3 md:mb-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-xl shadow-sm sm:h-11 sm:w-11">
            🛍️
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-extrabold leading-tight tracking-tight text-slate-900 sm:text-xl md:text-2xl">
              Shop By Category
            </h2>

            <p className="mt-0.5 hidden text-xs text-slate-500 sm:block md:text-sm">
              Find the healthcare products you need
            </p>
          </div>
        </div>

        {/* All Products */}
        <button
          type="button"
          onClick={() => onSelectCategory("")}
          aria-pressed={selectedCategory === ""}
          className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-300 sm:px-4 sm:py-2.5 sm:text-sm ${
            selectedCategory === ""
              ? "bg-sky-600 text-white shadow-md shadow-sky-600/20"
              : "border border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
          }`}
        >
          <span className="text-sm sm:text-base">▦</span>
          <span>All Products</span>
          <span className="hidden sm:inline">→</span>
        </button>
      </div>

      {/* Category Grid
          Mobile: 2 columns
          Small/Medium: 4 columns
          Large Desktop: 8 columns
      */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8 lg:gap-3 xl:gap-3.5">
        {categories.map((category) => {
          const isSelected = selectedCategory === category.name;
          const icon = getCategoryIcon(category);

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.name)}
              aria-pressed={isSelected}
              aria-label={`Browse ${category.name}`}
              className={`group relative flex min-w-0 items-center gap-2 rounded-xl border px-3 py-3 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 sm:flex-col sm:justify-center sm:gap-2 sm:px-2 sm:py-3.5 sm:text-center lg:flex-row lg:justify-start lg:gap-2 lg:px-3 lg:py-3 ${
                isSelected
                  ? "border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-600/20"
                  : "border-slate-200 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50/40 hover:shadow-md"
              }`}
            >
              {/* Icon */}
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl transition-transform duration-300 group-hover:scale-110 sm:h-10 sm:w-10 sm:text-2xl lg:h-9 lg:w-9 lg:text-xl ${
                  isSelected
                    ? "bg-white/15"
                    : "bg-slate-50 group-hover:bg-white"
                }`}
              >
                {icon}
              </span>

              {/* Name */}
              <span
                className={`min-w-0 flex-1 break-words text-[11px] font-bold leading-tight sm:flex-none sm:text-xs lg:text-[11px] xl:text-xs ${
                  isSelected
                    ? "text-white"
                    : "text-slate-800 group-hover:text-sky-700"
                }`}
              >
                {category.name}
              </span>

              {/* Selected check */}
              {isSelected && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-[9px] font-bold text-white">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
