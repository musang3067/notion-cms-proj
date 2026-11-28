import { CategoryNav } from "@/components/category-nav";
import { PostCard } from "@/components/post-card";
import { getCategoryCounts, getPublishedPosts } from "@/lib/posts";

// ISR: 60초마다 Notion 변경사항을 반영한다
export const revalidate = 60;

export default async function Home() {
  const posts = await getPublishedPosts();

  return (
    <div className="container mx-auto max-w-screen-2xl px-4 py-12 sm:py-16">
      <div className="mb-10 space-y-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          BOF 경쟁차 조사
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Body-on-Frame 플랫폼 경쟁차 조사 타임라인과 인사이트 로그입니다.
        </p>
      </div>

      <CategoryNav categories={getCategoryCounts(posts)} total={posts.length} />

      {posts.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          아직 발행된 글이 없습니다.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
