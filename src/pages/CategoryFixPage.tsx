import { useState } from 'react';
import { checkCategoryMismatches, fixCategoryMismatches } from '../utils/checkCategoryMismatch';

export default function CategoryFixPage() {
  const [checking, setChecking] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [result, setResult] = useState<string>('');

  const handleCheck = async () => {
    setChecking(true);
    setResult('Checking...\n');
    
    try {
      // Capture console logs
      const originalLog = console.log;
      let logs = '';
      console.log = (...args) => {
        logs += args.join(' ') + '\n';
        originalLog(...args);
      };
      
      await checkCategoryMismatches();
      
      console.log = originalLog;
      setResult(logs);
    } catch (error: any) {
      setResult('Error: ' + error.message);
    } finally {
      setChecking(false);
    }
  };

  const handleFix = async (dryRun: boolean) => {
    setFixing(true);
    setResult(dryRun ? 'Dry run (simulating)...\n' : 'Fixing...\n');
    
    try {
      // Capture console logs
      const originalLog = console.log;
      let logs = '';
      console.log = (...args) => {
        logs += args.join(' ') + '\n';
        originalLog(...args);
      };
      
      await fixCategoryMismatches(dryRun);
      
      console.log = originalLog;
      setResult(logs);
    } catch (error: any) {
      setResult('Error: ' + error.message);
    } finally {
      setFixing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            🔧 Category Mismatch Fixer
          </h1>
          
          <div className="space-y-4 mb-8">
            <p className="text-gray-600">
              This tool helps identify and fix mismatches between the <code className="bg-gray-100 px-2 py-1 rounded">category</code> and 
              <code className="bg-gray-100 px-2 py-1 rounded ml-1">categoryId</code> fields in your services.
            </p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-semibold text-yellow-900 mb-2">Common Issues:</h3>
              <ul className="list-disc list-inside text-yellow-800 space-y-1">
                <li>Service has <code>category: "Appliance Repair"</code> but shows under "Repair" in admin</li>
                <li>Category name doesn't match the category document name</li>
                <li>Missing <code>categoryId</code> field</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={handleCheck}
              disabled={checking || fixing}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {checking ? 'Checking...' : '🔍 Check for Issues'}
            </button>
            
            <button
              onClick={() => handleFix(true)}
              disabled={checking || fixing}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {fixing ? 'Running...' : '🧪 Dry Run (Simulate Fix)'}
            </button>
            
            <button
              onClick={() => {
                if (window.confirm('This will update your database. Are you sure?')) {
                  handleFix(false);
                }
              }}
              disabled={checking || fixing}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {fixing ? 'Fixing...' : '🔧 Fix Issues (APPLY CHANGES)'}
            </button>
          </div>

          {result && (
            <div className="bg-gray-900 text-gray-100 rounded-lg p-6 font-mono text-sm overflow-auto max-h-[500px]">
              <pre className="whitespace-pre-wrap">{result}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
