import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

// 1. 데이터베이스 연결 주소 가져오기
const connectionString = process.env.DATABASE_URL;

// 2. pg Pool 및 Prisma 어댑터 생성
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// 3. 어댑터를 장착한 Prisma Client 인스턴스 생성
const prisma = new PrismaClient({ adapter });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { originalUrl } = body;

    if (!originalUrl) {
      return NextResponse.json(
        { error: '변환할 URL을 입력해 주세요.' },
        { status: 400 }
      );
    }

    // 6자리 무작위 문자열 생성
    const shortCode = Math.random().toString(36).substring(2, 8);

    // DB에 데이터 저장
    const newUrl = await prisma.url.create({
      data: {
        originalUrl: originalUrl,
        shortCode: shortCode,
      },
    });

    return NextResponse.json(newUrl, { status: 201 });
    
  } catch (error) {
    console.error('URL 단축 중 오류 발생:', error);
    return NextResponse.json(
      { error: '서버 내부 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}