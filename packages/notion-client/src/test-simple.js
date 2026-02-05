/**
 * 간단한 Notion API 테스트 스크립트
 */

const { Client } = require('@notionhq/client');
require('dotenv').config({ path: '../../.env' });

const NOTION_API_KEY = process.env.NOTION_API_KEY;

if (!NOTION_API_KEY) {
  console.error('❌ NOTION_API_KEY가 설정되지 않았습니다.');
  process.exit(1);
}

const notion = new Client({ auth: NOTION_API_KEY });

async function testConnection() {
  console.log('🔍 Notion API 연결 테스트 중...\n');

  try {
    // 1. 사용자 정보 조회
    const me = await notion.users.me({});
    console.log('✅ Notion API 연결 성공!');
    console.log(`   사용자: ${me.name || 'Bot User'}\n`);

    // 2. 검색으로 페이지 찾기
    console.log('📄 워크스페이스 검색 중...');
    const search = await notion.search({
      filter: { property: 'object', value: 'page' },
      page_size: 5,
    });

    console.log(`   발견된 페이지: ${search.results.length}개\n`);

    if (search.results.length > 0) {
      console.log('📋 최근 페이지 목록:');
      search.results.slice(0, 3).forEach((page, idx) => {
        const title = page.properties?.title?.title?.[0]?.plain_text ||
                     page.properties?.Name?.title?.[0]?.plain_text ||
                     '제목 없음';
        console.log(`   ${idx + 1}. ${title}`);
      });
      console.log('');
    }

    // 3. 간단한 페이지 생성 테스트
    console.log('🚀 테스트 페이지 생성 중...');
    const testPage = await notion.pages.create({
      parent: { type: 'page_id', page_id: search.results[0].id },
      properties: {
        title: {
          title: [
            {
              text: {
                content: 'FittingMate AI 팀 테스트 - ' + new Date().toLocaleString('ko-KR'),
              },
            },
          ],
        },
      },
      icon: {
        type: 'emoji',
        emoji: '🧪',
      },
    });

    console.log('✅ 테스트 페이지 생성 성공!');
    console.log(`   페이지 ID: ${testPage.id}`);
    console.log(`   URL: https://notion.so/${testPage.id.replace(/-/g, '')}\n`);

    // 4. 데이터베이스 생성 테스트
    console.log('📊 테스트 데이터베이스 생성 중...');
    const testDb = await notion.databases.create({
      parent: { type: 'page_id', page_id: testPage.id },
      title: [
        {
          text: {
            content: '🧪 테스트 이슈 데이터베이스',
          },
        },
      ],
      properties: {
        제목: { title: {} },
        상태: {
          select: {
            options: [
              { name: 'TODO', color: 'gray' },
              { name: 'In Progress', color: 'yellow' },
              { name: 'Done', color: 'green' },
            ],
          },
        },
        담당자: {
          select: {
            options: [
              { name: 'PM', color: 'blue' },
              { name: 'Designer', color: 'purple' },
              { name: 'Frontend', color: 'pink' },
              { name: 'Backend', color: 'orange' },
              { name: 'AI', color: 'red' },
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
      },
    });

    console.log('✅ 테스트 데이터베이스 생성 성공!');
    console.log(`   DB ID: ${testDb.id}\n`);

    // 5. 테스트 이슈 생성
    console.log('📝 테스트 이슈 생성 중...');
    const issues = [
      {
        제목: '로그인 기능 - 요구사항 분석',
        담당자: 'PM',
        상태: 'TODO',
        우선순위: 'High',
      },
      {
        제목: '로그인 기능 - UI 설계',
        담당자: 'Designer',
        상태: 'TODO',
        우선순위: 'High',
      },
      {
        제목: '로그인 기능 - API 개발',
        담당자: 'Backend',
        상태: 'TODO',
        우선순위: 'High',
      },
      {
        제목: '로그인 기능 - UI 구현',
        담당자: 'Frontend',
        상태: 'TODO',
        우선순위: 'High',
      },
    ];

    for (const issue of issues) {
      const created = await notion.pages.create({
        parent: { database_id: testDb.id },
        properties: {
          제목: {
            title: [{ text: { content: issue.제목 } }],
          },
          담당자: { select: { name: issue.담당자 } },
          상태: { select: { name: issue.상태 } },
          우선순위: { select: { name: issue.우선순위 } },
        },
      });

      console.log(`   ✅ [${issue.담당자}] ${issue.제목}`);
    }

    console.log('\n🎉 모든 테스트 완료!');
    console.log('\n📊 결과 확인:');
    console.log(`   테스트 페이지: https://notion.so/${testPage.id.replace(/-/g, '')}`);
    console.log(`   테스트 DB: https://notion.so/${testDb.id.replace(/-/g, '')}`);
    console.log('\n💡 이제 실제 FittingMate 워크스페이스를 초기화할 준비가 되었습니다!');

  } catch (error) {
    console.error('\n❌ 오류 발생:', error.message);
    if (error.code === 'object_not_found') {
      console.error('   페이지를 찾을 수 없습니다. Integration이 페이지에 연결되었는지 확인하세요.');
    }
    process.exit(1);
  }
}

testConnection();
