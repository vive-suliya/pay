/**
 * Notion API 간단 테스트
 */

const { Client } = require('@notionhq/client');
require('dotenv').config();

const NOTION_API_KEY = process.env.NOTION_API_KEY;

console.log('🔍 Notion API 테스트 시작...\n');

const notion = new Client({ auth: NOTION_API_KEY });

async function createTestIssue() {
  try {
    // 1. 워크스페이스 검색
    console.log('📄 워크스페이스 페이지 검색 중...');
    const search = await notion.search({
      filter: { property: 'object', value: 'page' },
      page_size: 5,
    });

    if (search.results.length === 0) {
      console.error('❌ 페이지를 찾을 수 없습니다. Notion Integration을 페이지에 연결해주세요.');
      return;
    }

    const firstPage = search.results[0];
    console.log(`✅ 첫 번째 페이지 발견: ${firstPage.id}\n`);

    // 2. FittingMate 대시보드 페이지 생성
    console.log('📊 FittingMate 대시보드 생성 중...');
    const dashboard = await notion.pages.create({
      parent: { type: 'page_id', page_id: firstPage.id },
      properties: {
        title: {
          title: [{ text: { content: 'FittingMate AI 팀 대시보드' } }],
        },
      },
      icon: { type: 'emoji', emoji: '🎯' },
    });

    console.log(`✅ 대시보드 생성 완료: ${dashboard.id}`);
    console.log(`   URL: https://notion.so/${dashboard.id.replace(/-/g, '')}\n`);

    // 3. PM 이슈 데이터베이스 생성
    console.log('📋 PM 이슈 데이터베이스 생성 중...');
    const pmDb = await notion.databases.create({
      parent: { type: 'page_id', page_id: dashboard.id },
      title: [{ text: { content: '📋 기획 이슈 (Product Manager)' } }],
      icon: { type: 'emoji', emoji: '📋' },
      properties: {
        제목: { title: {} },
        설명: { rich_text: {} },
        담당자: {
          select: {
            options: [{ name: 'PM', color: 'blue' }],
          },
        },
        상태: {
          select: {
            options: [
              { name: 'TODO', color: 'gray' },
              { name: 'In Progress', color: 'yellow' },
              { name: 'Done', color: 'green' },
            ],
          },
        },
        우선순위: {
          select: {
            options: [
              { name: 'High', color: 'red' },
              { name: 'Medium', color: 'yellow' },
              { name: 'Low', color: 'gray' },
            ],
          },
        },
        카테고리: {
          select: {
            options: [
              { name: '요구사항', color: 'blue' },
              { name: '기획', color: 'purple' },
              { name: '분석', color: 'pink' },
            ],
          },
        },
      },
    });

    console.log(`✅ PM DB 생성 완료: ${pmDb.id}\n`);

    // 4. 테스트 이슈 생성
    console.log('📝 테스트 이슈 생성 중...');
    const issues = [
      '로그인 기능 - 요구사항 분석',
      '회원가입 페이지 - 기획',
      '사용자 프로필 - 요구사항 정의',
    ];

    for (const title of issues) {
      const issue = await notion.pages.create({
        parent: { database_id: pmDb.id },
        properties: {
          제목: { title: [{ text: { content: title } }] },
          담당자: { select: { name: 'PM' } },
          상태: { select: { name: 'TODO' } },
          우선순위: { select: { name: 'High' } },
          카테고리: { select: { name: '요구사항' } },
        },
      });
      console.log(`   ✅ ${title}`);
    }

    console.log('\n🎉 테스트 완료!');
    console.log('\n📊 생성된 항목:');
    console.log(`   대시보드: https://notion.so/${dashboard.id.replace(/-/g, '')}`);
    console.log(`   PM DB: https://notion.so/${pmDb.id.replace(/-/g, '')}`);
    console.log('\n💡 Notion에서 확인해보세요!');

    // .env 파일 업데이트 안내
    console.log('\n📝 .env 파일에 다음을 추가하세요:');
    console.log(`NOTION_DASHBOARD_PAGE_ID=${dashboard.id}`);
    console.log(`NOTION_DB_PM=${pmDb.id}`);

  } catch (error) {
    console.error('\n❌ 오류 발생:', error.message);
    if (error.code) {
      console.error(`   코드: ${error.code}`);
    }
  }
}

createTestIssue();
