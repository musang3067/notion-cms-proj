import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryNav } from "@/components/category-nav";
import { PostCard } from "@/components/post-card";
import { getCategoryCounts, getPublishedPosts } from "@/lib/posts";

// ISR: 60초마다 Notion 변경사항을 반영한다
export const revalidate = 60;

type Props = { params: Promise<{ name: string }> };

// 동적 세그먼트 값은 URL 인코딩된 상태로 올 수 있으므로 디코딩한다
function decodeName(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return getCategoryCounts(posts).map(({ name }) => ({ name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  return { title: decodeName(name) };
}

export default async function CategoryPage({ params }: Props) {
  const name = decodeName((await params).name);
  const allPosts = await getPublishedPosts();
  const posts = allPosts.filter((post) => post.category === name);

  // 글이 없는 카테고리는 존재하지 않는 것으로 처리한다
  if (posts.length === 0) notFound();

  return (
    <div className="container mx-auto max-w-screen-2xl px-4 py-12 sm:py-16">
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">{name}</h1>

      <CategoryNav
        categories={getCategoryCounts(allPosts)}
        total={allPosts.length}
        active={name}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
