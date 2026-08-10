'use client';

import { useState } from 'react';

// 클립보드 복사 함수
  const copyToClipboard = async () => {
    try {
      // shortUrl 부분은 실제 단축된 URL이 저장된 변수 이름으로 맞춰주세요.
      await navigator.clipboard.writeText(shortUrl); 
      alert("✅ 짧은 주소가 클립보드에 복사되었습니다!");
    } catch (error) {
      alert("❌ 복사에 실패했습니다. 직접 드래그해서 복사해 주세요.");
    }
  };

export default function Home() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

        {/* 단축된 URL이 생성되었을 때만 보여주는 영역 예시 */}
          {shortUrl && (
            <div className="mt-6 p-4 bg-gray-50 rounded-md border border-gray-200">
              <p className="text-sm text-gray-500 mb-2">생성된 단축 URL</p>
              <div className="flex items-center justify-between">
                <a href={shortUrl} target="_blank" className="text-blue-600 font-medium hover:underline">
                  {shortUrl}
                </a>
                
                {/* 바로 이 버튼이 복사 기능을 실행합니다 */}
                <button
                  onClick={copyToClipboard}
                  className="ml-4 p-2 text-gray-500 hover:bg-gray-200 rounded-md transition-colors"
                  title="복사하기"
                >
                  📋 복사
                </button>
              </div>
            </div>
          )} 


  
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

      // 현재 도메인(localhost 또는 배포된 도메인)을 포함한 전체 짧은 주소 생성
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
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          간편한 URL 단축 서비스
        </h1>
        <p className="text-center text-gray-500 mb-8">
          긴 주소를 짧고 간편하게 줄여보세요!
        </p>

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

        {error && (
          <div className="mt-6 p-4 text-red-700 bg-red-100 rounded-lg text-center">
            {error}
          </div>
        )}

        {shortUrl && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <p className="text-sm text-gray-600 mb-2">성공적으로 생성되었습니다!</p>
            <a
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xl font-bold text-blue-600 hover:underline break-all"
            >
              {shortUrl}
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
