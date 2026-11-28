import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NotionBlocks } from "@/components/notion-blocks";
import { getPostBlocks, getPostById, getPublishedPosts } from "@/lib/posts";

// ISR: 60초마다 Notion 변경사항을 반영한다
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

// 발행된 글은 빌드 시 미리 생성하고, 새 글은 요청 시 생성한다
export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ id: post.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);
  return { title: post?.title ?? "글을 찾을 수 없습니다" };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();

  const blocks = await getPostBlocks(post.id);

  return (
    <article className="container mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        목록으로
      </Link>

      <header className="mb-10 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {post.category && <Badge>{post.category}</Badge>}
          {post.publishedAt && (
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              {post.publishedAt}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{post.title}</h1>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </header>

      <NotionBlocks blocks={blocks} />
    </article>
  );
}
