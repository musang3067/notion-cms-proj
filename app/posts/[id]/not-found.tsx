import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PostNotFound() {
  return (
    <div className="container mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">글을 찾을 수 없습니다</h1>
      <p className="text-muted-foreground">
        삭제되었거나 아직 발행되지 않은 글입니다.
      </p>
      <Button asChild>
        <Link href="/">목록으로 돌아가기</Link>
      </Button>
    </div>
  );
}
