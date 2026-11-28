import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  categories: { name: string; count: number }[];
  total: number;
  active?: string; // 선택된 카테고리 이름 (없으면 "전체")
};

// 카테고리 필터 칩. 모바일에서는 가로 스크롤된다
export function CategoryNav({ categories, total, active }: Props) {
  const chip = (isActive: boolean) =>
    cn(
      "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
      isActive
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:text-foreground",
    );

  return (
    <nav aria-label="카테고리" className="-mx-4 mb-8 overflow-x-auto px-4">
      <div className="flex w-max gap-2">
        <Link href="/" className={chip(!active)}>
          전체 ({total})
        </Link>
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/category/${encodeURIComponent(category.name)}`}
            className={chip(active === category.name)}
          >
            {category.name} ({category.count})
          </Link>
        ))}
      </div>
    </nav>
  );
}
