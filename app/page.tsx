'use client';

import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

export default function Home() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // ⭐ QR코드 크기를 관리하는 변수 추가 (기본값 200)
  const [qrSize, setQrSize] = useState(200);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl); 
      alert("✅ 짧은 주소가 클립보드에 복사되었습니다!");
    } catch (error) {
      alert("❌ 복사에 실패했습니다. 직접 드래그해서 복사해 주세요.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      const fullShortUrl = `${window.location.origin}/${data.shortCode}`;
      setShortUrl(fullShortUrl);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ==================================================
  // ⭐ QR 코드 이미지 다운로드 함수
  // ==================================================
  const downloadQR = (format: 'png' | 'jpg') => {
    // 화면에 그려진 QR코드 캔버스를 찾습니다.
    const canvas = document.getElementById('qr-code-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    // 캔버스를 이미지 URL로 변환합니다.
    const imageUrl = canvas.toDataURL(`image/${format === 'jpg' ? 'jpeg' : 'png'}`);
    
    // 가상의 링크를 만들어서 다운로드를 실행시킵니다.
    const downloadLink = document.createElement('a');
    downloadLink.href = imageUrl;
    downloadLink.download = `qrcode_${qrSize}px.${format}`; // 파일명 예시: qrcode_200px.png
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-xl p-8 bg-white rounded-2xl shadow-lg">
        
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          간편한 URL 단축 서비스
        </h1>
        <p className="text-center text-gray-500 mb-8">
          긴 URL을 입력하면 짧은 URL로 바꿔드립니다.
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
          <div className="mt-8 p-6 bg-gray-50 border border-gray-100 rounded-lg">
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
                className="flex-shrink-0 p-2 text-gray-500 hover:text-gray-700 transition"
                title="복사하기"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* ⭐ 3단계: zrr.kr 스타일로 업그레이드된 QR코드 영역 ⭐ */}
        {shortUrl && (
          <div className="mt-6 p-6 border border-dashed border-gray-300 rounded-lg bg-white flex flex-col md:flex-row items-center gap-6">
            
            {/* 왼쪽: QR코드 보여주기 */}
            <div className="flex flex-col items-center gap-2">
              <div className="p-2 border border-gray-200 rounded-lg bg-white shadow-sm inline-block">
                <QRCodeCanvas
                  id="qr-code-canvas"
                  value={shortUrl}
                  size={qrSize} // 선택한 크기가 여기에 적용됩니다.
                  level={"H"}
                  includeMargin={true} // 스캔이 잘 되도록 여백 추가
                />
              </div>
              <p className="text-xs text-gray-400">우클릭 → 이미지 저장 가능</p>
            </div>

            {/* 오른쪽: 옵션 및 다운로드 버튼 */}
            <div className="flex-1 flex flex-col justify-center w-full">
              <h3 className="text-lg font-bold text-gray-800 mb-1">QR코드</h3>
              <p className="text-sm text-gray-500 mb-4">
                스마트폰으로 스캔하면 바로 해당 페이지로 이동합니다.
              </p>
              
              {/* 크기 선택 드롭다운 */}
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">크기 선택</label>
                <select
                  value={qrSize}
                  onChange={(e) => setQrSize(Number(e.target.value))}
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={100}>작게 (100px)</option>
                  <option value={200}>보통 (200px)</option>
                  <option value={300}>크게 (300px)</option>
                </select>
              </div>

              {/* 다운로드 버튼들 */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => downloadQR('png')}
                  className="flex-1 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50 transition"
                >
                  ⬇️ PNG 저장
                </button>
                <button
                  onClick={() => downloadQR('jpg')}
                  className="flex-1 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50 transition"
                >
                  ⬇️ JPG 저장
                </button>
              </div>

              {/* 새 창에서 열기 버튼 */}
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-2 bg-blue-50 text-blue-600 text-center text-sm rounded border border-blue-100 hover:bg-blue-100 transition"
              >
                🔗 새창에서 링크 열기
              </a>
            </div>

          </div>
        )}
        
      </div>
    </main>
  );
}
