import {
  APIErrorCode,
  isFullBlock,
  isFullPage,
  isNotionClientError,
} from "@notionhq/client";
import type { BlockObjectResponse, PageObjectResponse } from "@notionhq/client";
import { getDataSourceId, getNotion } from "@/lib/notion";

export type Post = {
  id: string;
  title: string;
  category: string | null;
  tags: string[];
  publishedAt: string | null;
  status: string | null;
};

// Notion 페이지 응답을 앱에서 쓰는 Post 타입으로 변환한다
function toPost(page: PageObjectResponse): Post {
  const props = page.properties;

  const title = props.Title?.type === "title" ? props.Title.title : [];
  const category = props.Category?.type === "select" ? props.Category.select : null;
  const tags = props.Tags?.type === "multi_select" ? props.Tags.multi_select : [];
  const published = props.Published?.type === "date" ? props.Published.date : null;
  const status = props.Status?.type === "select" ? props.Status.select : null;

  return {
    id: page.id,
    title: title.map((t) => t.plain_text).join("") || "제목 없음",
    category: category?.name ?? null,
    tags: tags.map((t) => t.name),
    publishedAt: published?.start ?? null,
    status: status?.name ?? null,
  };
}

// 글 목록에서 카테고리별 글 수를 집계한다 (글이 많은 순)
export function getCategoryCounts(posts: Post[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    if (post.category) counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"));
}

export type BlockWithChildren = BlockObjectResponse & {
  children?: BlockWithChildren[];
};

// 글 한 건을 가져온다. 발행되지 않았거나 DB에 속하지 않은 페이지는 null (초안 노출 방지)
export async function getPostById(id: string): Promise<Post | null> {
  const notion = getNotion();
  const dataSourceId = await getDataSourceId();

  try {
    const page = await notion.pages.retrieve({ page_id: id });
    if (!isFullPage(page)) return null;

    const parent = page.parent;
    if (parent.type !== "data_source_id" || parent.data_source_id !== dataSourceId) {
      return null;
    }

    const post = toPost(page);
    return post.status === "발행됨" ? post : null;
  } catch (error) {
    if (isNotionClientError(error) && error.code === APIErrorCode.ObjectNotFound) {
      return null;
    }
    if (isNotionClientError(error) && error.code === APIErrorCode.ValidationError) {
      return null; // 잘못된 ID 형식
    }
    throw error;
  }
}

// 페이지 본문 블록을 가져온다 (페이지네이션, 하위 블록 재귀 처리)
export async function getPostBlocks(blockId: string): Promise<BlockWithChildren[]> {
  const notion = getNotion();
  const blocks: BlockWithChildren[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.blocks.children.list({
      block_id: blockId,
      start_cursor: cursor,
      page_size: 100,
    });

    for (const block of response.results) {
      if (!isFullBlock(block)) continue;
      const item: BlockWithChildren = block;
      if (block.has_children) item.children = await getPostBlocks(block.id);
      blocks.push(item);
    }

    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return blocks;
}

// 발행된 글 목록을 발행일 내림차순으로 가져온다 (페이지네이션 처리)
export async function getPublishedPosts(): Promise<Post[]> {
  const notion = getNotion();
  const dataSourceId = await getDataSourceId();

  const posts: Post[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.dataSources.query({
      data_source_id: dataSourceId,
      filter: { property: "Status", select: { equals: "발행됨" } },
      sorts: [{ property: "Published", direction: "descending" }],
      start_cursor: cursor,
      page_size: 100,
    });

    for (const page of response.results) {
      if (isFullPage(page)) posts.push(toPost(page));
    }

    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return posts;
}
