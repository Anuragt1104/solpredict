"use client";

interface CategoryFilterProps {
  categories: string[];
  selected: string | null;
  onSelect: (category: string | null) => void;
}

const categoryIcons: Record<string, string> = {
  politics: "🏛️",
  crypto: "₿",
  sports: "⚽",
  economics: "📈",
  entertainment: "🎬",
  science: "🔬",
  weather: "🌤️",
};

export default function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect(null)}
        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
          selected === null
            ? "bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/50"
            : "bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white"
        }`}
      >
        All Markets
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat === selected ? null : cat)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            selected === cat
              ? "bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/50"
              : "bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white"
          }`}
        >
          {categoryIcons[cat.toLowerCase()] || "📊"} {cat}
        </button>
      ))}
    </div>
  );
}
