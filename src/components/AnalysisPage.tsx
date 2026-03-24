import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCredits } from '../hooks/useCredits';
import { Upload, Camera, FileText, AlertCircle, CheckCircle, Loader } from 'lucide-react';

interface AnalysisPageProps {
  personalityType: 'consultant' | 'defense' | 'judge' | 'analyst' | 'financial';
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const colorClasses = {
  blue: 'from-blue-500 to-blue-600',
  green: 'from-green-500 to-green-600',
  purple: 'from-purple-500 to-purple-600',
  orange: 'from-orange-500 to-orange-600',
  red: 'from-red-500 to-red-600',
};

export function AnalysisPage({ personalityType, title, description, icon: Icon, color }: AnalysisPageProps) {
  const { profile } = useAuth();
  const { credits } = useCredits();
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const handleFileUpload = async (file: File) => {
    setExtracting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/extract-text`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setText(data.text);
    } catch (err: any) {
      setError(err.message || 'فشل استخراج النص من الملف');
    } finally {
      setExtracting(false);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setShowCamera(true);
    } catch (err) {
      setError('فشل فتح الكاميرا. يرجى التحقق من الأذونات.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);

      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
          await handleFileUpload(file);
          stopCamera();
        }
      }, 'image/jpeg');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('يرجى إدخال نص أو رفع ملف للتحليل');
      return;
    }

    if (credits < 1) {
      setError('رصيد غير كافٍ. يرجى شحن حسابك.');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-legal`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            text,
            personalityType,
            userId: profile?.id,
            countryId: profile?.country_id,
            language: profile?.language,
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setResult(data.result);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء التحليل');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className={`bg-gradient-to-r ${colorClasses[color as keyof typeof colorClasses]} rounded-2xl p-8 text-white shadow-xl`}>
        <div className="flex items-center gap-4 mb-4">
          <Icon className="w-16 h-16" />
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-white/90">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
            <span className="text-sm">الرصيد المتبقي: </span>
            <span className="font-bold text-xl">{credits}</span>
          </div>
          <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-2">
            <span className="text-sm">تكلفة التحليل: </span>
            <span className="font-bold text-xl">1</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">إدخال النص</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={extracting}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition border border-blue-200"
          >
            <Upload className="w-5 h-5" />
            <span>رفع ملف</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.pdf,.jpg,.jpeg,.png,.gif"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className="hidden"
          />

          <button
            onClick={startCamera}
            disabled={extracting || showCamera}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition border border-green-200"
          >
            <Camera className="w-5 h-5" />
            <span>التقاط صورة</span>
          </button>

          <button
            onClick={() => setText('')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition border border-gray-200"
          >
            <FileText className="w-5 h-5" />
            <span>مسح النص</span>
          </button>
        </div>

        {showCamera && (
          <div className="mb-4 space-y-3">
            <video ref={videoRef} autoPlay className="w-full rounded-lg border border-gray-300" />
            <div className="flex gap-2">
              <button
                onClick={capturePhoto}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition"
              >
                التقاط الصورة
              </button>
              <button
                onClick={stopCamera}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {extracting && (
          <div className="mb-4 flex items-center justify-center gap-3 p-4 bg-blue-50 rounded-lg">
            <Loader className="w-5 h-5 animate-spin text-blue-600" />
            <span className="text-blue-700">جاري استخراج النص من الملف...</span>
          </div>
        )}

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          placeholder="أدخل النص هنا أو قم برفع ملف..."
        />

        <button
          onClick={handleAnalyze}
          disabled={loading || !text.trim() || credits < 1}
          className="mt-4 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader className="w-5 h-5 animate-spin" />
              جاري التحليل...
            </span>
          ) : (
            'تحليل'
          )}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">نتيجة التحليل</h2>
          </div>
          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">{result}</div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => navigator.clipboard.writeText(result)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              نسخ النتيجة
            </button>
            <button
              onClick={() => {
                const blob = new Blob([result], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${title}-${Date.now()}.txt`;
                a.click();
              }}
              className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
            >
              تحميل كملف
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
