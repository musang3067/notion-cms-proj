import { Client } from "@notionhq/client";

// 환경변수 검증: 누락 시 원인을 바로 알 수 있도록 명확한 오류를 던진다
function getEnv(name: "NOTION_TOKEN" | "NOTION_DATABASE_ID"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `환경변수 ${name}이(가) 설정되지 않았습니다. .env.local을 확인하세요.`,
    );
  }
  return value;
}

// Notion 클라이언트는 서버 컴포넌트/서버 코드에서만 사용한다 (토큰 노출 방지)
let client: Client | null = null;

export function getNotion(): Client {
  client ??= new Client({ auth: getEnv("NOTION_TOKEN") });
  return client;
}

// SDK v5는 database 아래의 data source를 조회해야 하므로 ID를 한 번 해석해 캐싱한다
let dataSourceIdPromise: Promise<string> | null = null;

export function getDataSourceId(): Promise<string> {
  dataSourceIdPromise ??= (async () => {
    const database = await getNotion().databases.retrieve({
      database_id: getEnv("NOTION_DATABASE_ID"),
    });
    const dataSource =
      "data_sources" in database ? database.data_sources[0] : undefined;
    if (!dataSource) {
      throw new Error("데이터베이스에서 data source를 찾을 수 없습니다.");
    }
    return dataSource.id;
  })().catch((error) => {
    // 실패 결과를 캐싱하지 않도록 초기화
    dataSourceIdPromise = null;
    throw error;
  });
  return dataSourceIdPromise;
}
