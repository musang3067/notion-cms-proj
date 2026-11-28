import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { Post } from "@/lib/posts";

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/posts/${post.id}`} className="group block h-full">
      <Card className="h-full border-border/40 transition-colors group-hover:border-border">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {post.category && <Badge>{post.category}</Badge>}
            {post.publishedAt && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" />
                {post.publishedAt}
              </span>
            )}
          </div>
          <CardTitle className="text-lg leading-snug group-hover:underline">
            {post.title}
          </CardTitle>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardHeader>
      </Card>
    </Link>
  );
}
