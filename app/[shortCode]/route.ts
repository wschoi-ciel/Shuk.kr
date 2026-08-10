import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// params의 타입을 Promise로 변경합니다.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  try {
    // ✅ Next.js 15 변경점: params를 await로 먼저 풀어준 뒤 shortCode를 가져옵니다.
    const resolvedParams = await params;
    const shortCode = resolvedParams.shortCode;

    const urlRecord = await prisma.url.findUnique({
      where: { shortCode: shortCode },
    });

    if (!urlRecord) {
      return new NextResponse('존재하지 않거나 만료된 단축 URL입니다.', { status: 404 });
    }

    await prisma.url.update({
      where: { id: urlRecord.id },
      data: { clicks: urlRecord.clicks + 1 },
    });

    return NextResponse.redirect(urlRecord.originalUrl);
    
  } catch (error) {
    console.error('리다이렉트 처리 중 오류 발생:', error);
    return new NextResponse('서버 내부 오류가 발생했습니다.', { status: 500 });
  }
}