'use client';

import { useState } from 'react';
// ⭐ 새롭게 추가된 QR 코드 라이브러리
import { QRCodeCanvas } from 'qrcode.react';

export default function Home() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 클립보드 복사 함수
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl); 
      alert("✅ 짧은 주소가 클립보드에 복사되었습니다!");
    } catch (error) {
      alert("❌ 복사에 실패했습니다. 직접 드래그해서 복사해 주세요.");
    }
  };

  // 폼 제출 (URL 줄이기) 함수
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // 폼 제출 시 페이지 새로고침 방지
    setIsLoading(true);
    setError('');
    setShortUrl('');

    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ originalUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'URL 단축에 실패했습니다.');
      }

      // 현재 도메인을 포함한 전체 짧은 주소 생성
      const fullShortUrl = `${window.location.origin}/${data.shortCode}`;
      setShortUrl(fullShortUrl);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-xl p-8 bg-white rounded-2xl shadow-lg">
        
        {/* 타이틀 영역 */}
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          간편한 URL 단축 서비스
        </h1>
        <p className="text-center text-gray-500 mb-8">
          긴 주소를 짧고 간편하게 줄여보세요!
        </p>

        {/* URL 입력 폼 영역 */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="url"
            placeholder="https://example.com/very-long-url..."
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            required
            className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full p-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition disabled:bg-gray-400"
          >
            {isLoading ? '생성 중...' : 'URL 줄이기'}
          </button>
        </form>

        {/* 에러 메시지 영역 */}
        {error && (
          <div className="mt-6 p-4 text-red-700 bg-red-100 rounded-lg text-center">
            {error}
          </div>
        )}

        {/* 성공 시 나타나는 단축 URL 및 복사 버튼 영역 */}
        {shortUrl && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-gray-600 mb-2 font-medium">생성된 단축 URL</p>
            <div className="flex items-center justify-between gap-4">
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-bold text-blue-600 hover:underline break-all"
              >
                {shortUrl}
              </a>
              <button
                onClick={copyToClipboard}
                className="flex-shrink-0 px-4 py-2 bg-white border border-blue-300 text-blue-600 font-medium rounded-md hover:bg-blue-50 transition flex items-center gap-2"
                title="복사하기"
              >
                📋 복사
              </button>
            </div>
          </div>
        )}

        {/* ⭐ 2단계: 새롭게 추가된 QR 코드 표시 영역 ⭐ */}
        {shortUrl && (
          <div className="mt-6 p-6 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center bg-white">
            <h3 className="text-lg font-bold text-gray-700 mb-1">QR코드</h3>
            <p className="text-sm text-gray-500 mb-6 text-center">
              스마트폰으로 스캔하면 바로 해당 페이지로 이동합니다.
            </p>
            
            <div className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
              <QRCodeCanvas
                id="qr-code-canvas"
                value={shortUrl} // 여기에 단축된 URL이 들어갑니다!
                size={180}       // QR코드 크기
                level={"H"}      // 오류 복원 수준 (높을수록 좋음)
              />
            </div>
          </div>
        )}
        
      </div>
    </main>
  );
}
