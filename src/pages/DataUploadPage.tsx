import { useState } from 'react';
import { uploadAllData, uploadCategories, uploadServices } from '../scripts/uploadDataToFirestore';
import { Upload, Check, X, Loader } from 'lucide-react';

export default function DataUploadPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; categories?: number; services?: number; error?: string } | null>(null);

  const handleUploadAll = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const res = await uploadAllData();
      setResult(res);
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadCategories = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const res = await uploadCategories();
      setResult({ success: true, categories: res.count });
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadServices = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const res = await uploadServices();
      setResult({ success: true, services: res.count });
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Data to Firestore</h1>
          <p className="text-gray-600 mb-8">Upload categories and services to your Firebase database</p>

          <div className="space-y-4">
            <button
              onClick={handleUploadAll}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader className="h-6 w-6 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-6 w-6" />
                  Upload All Data (Categories + Services)
                </>
              )}
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or upload individually</span>
              </div>
            </div>

            <button
              onClick={handleUploadCategories}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5" />
                  Upload Categories Only
                </>
              )}
            </button>

            <button
              onClick={handleUploadServices}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5" />
                  Upload Services Only
                </>
              )}
            </button>
          </div>

          {result && (
            <div className={`mt-6 p-4 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center gap-3">
                {result.success ? (
                  <Check className="h-6 w-6 text-green-600 flex-shrink-0" />
                ) : (
                  <X className="h-6 w-6 text-red-600 flex-shrink-0" />
                )}
                <div className="flex-1">
                  {result.success ? (
                    <>
                      <h3 className="font-semibold text-green-900">Upload Successful!</h3>
                      {result.categories && <p className="text-sm text-green-700 mt-1">✅ {result.categories} categories uploaded</p>}
                      {result.services && <p className="text-sm text-green-700 mt-1">✅ {result.services} services uploaded</p>}
                    </>
                  ) : (
                    <>
                      <h3 className="font-semibold text-red-900">Upload Failed</h3>
                      <p className="text-sm text-red-700 mt-1">{result.error}</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Important Notes:</h3>
            <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
              <li>This will add data to your Firestore database</li>
              <li>Make sure your Firebase project is configured correctly</li>
              <li>Check Firestore rules to ensure write permissions</li>
              <li>This operation can be run multiple times (will overwrite existing data)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
