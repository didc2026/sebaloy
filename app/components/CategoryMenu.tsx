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

/**
 * Always returns a visible emoji icon.
 * Priority:
 * 1. Firestore icon
 * 2. Category slug/name mapping
 * 3. Generic shopping icon
 */
function getCategoryIcon(category: Category): string {
  const savedIcon = category.icon?.trim();

  if (savedIcon) {
    return savedIcon;
  }

  const value = `${category.slug || ""} ${category.name || ""}`
    .toLowerCase()
    .trim();

  if (value.includes("medicine") || value.includes("drug")) return "💊";
  if (value.includes("healthcare") || value.includes("health")) return "🏥";
  if (value.includes("medical-device") || value.includes("medical device"))
    return "🩺";
  if (value.includes("lab-test") || value.includes("lab test")) return "🧪";
  if (value.includes("baby") || value.includes("mom")) return "👶";
  if (value.includes("nutrition") || value.includes("nutri")) return "🌿";
  if (value.includes("personal-care") || value.includes("personal care"))
    return "🧴";
  if (value.includes("animal") || value.includes("feed")) return "🐾";

  return "🛍️";
}

export default function CategoryMenu({
  selectedCategory,
  onSelectCategory,
}: CategoryMenuProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const q = query(
          collection(db, "categories"),
          where("status", "==", true),
          orderBy("sortOrder", "asc")
        );

        const snapshot = await getDocs(q);

        if (!active) return;

        const data = snapshot.docs
          .map((doc) => {
            const raw = doc.data() as Partial<Omit<Category, "id">>;

            return {
              id: doc.id,
              name: raw.name || "",
              slug: raw.slug || "",
              icon: raw.icon || "",
              sortOrder: Number(raw.sortOrder) || 0,
              status: raw.status === true,
            };
          })
          .filter((category) => category.name);

        setCategories(data);
      } catch (error) {
        console.error("Error loading categories:", error);

        if (active) {
          setCategories([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="w-full">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="h-8 w-44 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-slate-100" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-[66px] animate-pulse rounded-xl border border-slate-100 bg-slate-50"
            />
          ))}
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Shop by category"
      className="w-full"
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3 md:mb-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="
              flex h-10 w-10 shrink-0 items-center justify-center
              rounded-xl border border-sky-100 bg-sky-50
              text-xl shadow-sm
              sm:h-11 sm:w-11
            "
            aria-hidden="true"
          >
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
          className={`
            flex shrink-0 items-center gap-1.5 rounded-full
            px-3.5 py-2 text-xs font-bold
            transition-all duration-300
            focus:outline-none focus-visible:ring-2
            focus-visible:ring-sky-500 focus-visible:ring-offset-2
            sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm
            ${
              selectedCategory === ""
                ? "bg-sky-600 text-white shadow-md shadow-sky-600/20"
                : "border border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
            }
          `}
        >
          <span className="text-sm sm:text-base" aria-hidden="true">
            ▦
          </span>
          <span>All Products</span>
          <span className="hidden sm:inline" aria-hidden="true">
            →
          </span>
        </button>
      </div>

      {/* Category Grid
          Mobile: 2 columns
          Tablet: 4 columns
          Desktop: 8 columns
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
              className={`
                group relative flex min-w-0 items-center gap-2
                rounded-xl border px-3 py-3 text-left
                transition-all duration-300
                focus:outline-none focus-visible:ring-2
                focus-visible:ring-sky-500 focus-visible:ring-offset-2
                sm:flex-col sm:justify-center sm:gap-2
                sm:px-2 sm:py-3.5 sm:text-center
                lg:flex-row lg:justify-start lg:gap-2
                lg:px-3 lg:py-3
                ${
                  isSelected
                    ? "border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-600/20"
                    : "border-slate-200 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50/50 hover:shadow-md"
                }
              `}
            >
              {/* Icon */}
              <span
                className={`
                  flex h-9 w-9 shrink-0 items-center justify-center
                  rounded-xl text-xl leading-none
                  transition-transform duration-300
                  group-hover:scale-110
                  sm:h-10 sm:w-10 sm:text-2xl
                  lg:h-9 lg:w-9 lg:text-xl
                  ${
                    isSelected
                      ? "bg-white/15"
                      : "bg-slate-50 group-hover:bg-white"
                  }
                `}
                aria-hidden="true"
              >
                {icon}
              </span>

              {/* Category Name */}
              <span
                className={`
                  min-w-0 flex-1 break-words
                  text-[11px] font-bold leading-tight
                  sm:flex-none sm:text-xs
                  lg:text-[11px] xl:text-xs
                  ${
                    isSelected
                      ? "text-white"
                      : "text-slate-800 group-hover:text-sky-700"
                  }
                `}
              >
                {category.name}
              </span>

              {/* Selected Check */}
              {isSelected && (
                <span
                  className="
                    absolute right-1.5 top-1.5
                    flex h-4 w-4 items-center justify-center
                    rounded-full bg-white/20
                    text-[9px] font-bold text-white
                  "
                  aria-hidden="true"
                >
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
