'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Download,
  RefreshCw 
} from 'lucide-react';
import { ProductCsvSchema, CategoryCsvSchema } from '@/src/types/product.types';

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface CsvSynchronizerProps {
  type: 'products' | 'categories';
  onDataParsed?: (data: any[]) => void;
  onSync?: (data: any[]) => Promise<void>;
}

export default function CsvSynchronizer({ 
  type, 
  onDataParsed,
  onSync 
}: CsvSynchronizerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState('');

  const schema = type === 'products' ? ProductCsvSchema : CategoryCsvSchema;

  // Validate CSV data against Zod schema
  const validateData = useCallback((data: any[]) => {
    setIsValidating(true);
    const errors: ValidationError[] = [];

    data.forEach((row, index) => {
      const result = schema.safeParse(row);
      if (!result.success) {
        result.error.errors.forEach((err) => {
          errors.push({
            row: index + 2, // +2 because: 1-indexed and skip header row
            field: err.path.join('.'),
            message: err.message,
          });
        });
      }
    });

    setValidationErrors(errors);
    setIsValidating(false);
    return errors.length === 0;
  }, [schema]);

  // Handle CSV file drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFile(file);
    setSyncStatus('idle');
    setValidationErrors([]);
    setParsedData([]);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transform: (value, field) => {
        // Handle pipe-separated arrays
        if (typeof value === 'string' && value.includes('|')) {
          return value.split('|').map(v => v.trim());
        }
        return value;
      },
      complete: (results) => {
        const data = results.data as any[];
        setParsedData(data);
        
        const isValid = validateData(data);
        
        if (isValid && onDataParsed) {
          onDataParsed(data);
        }
      },
      error: (error) => {
        setValidationErrors([{
          row: 0,
          field: 'file',
          message: `CSV Parse Error: ${error.message}`,
        }]);
      },
    });
  }, [validateData, onDataParsed]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
  });

  // Sync data to server
  const handleSync = async () => {
    if (parsedData.length === 0 || validationErrors.length > 0) {
      return;
    }

    setIsSyncing(true);
    setSyncStatus('idle');

    try {
      if (onSync) {
        await onSync(parsedData);
      }

      setSyncStatus('success');
      setSyncMessage(`Successfully synced ${parsedData.length} ${type}`);
    } catch (error) {
      setSyncStatus('error');
      setSyncMessage(error instanceof Error ? error.message : 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  // Download CSV template
  const downloadTemplate = () => {
    const headers = type === 'products'
      ? ['id', 'categoryId', 'name', 'slug', 'description', 'price', 'sku', 'images', 'configuration']
      : ['id', 'name', 'slug', 'description', 'parentId'];

    const csvContent = headers.join(',');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-template.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b">
          <CardTitle className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Upload className="h-6 w-6 text-blue-600" />
            CSV Synchronizer - {type === 'products' ? 'Products' : 'Categories'}
          </CardTitle>
          <CardDescription className="mt-1.5 text-base">
            Upload CSV files to bulk import or update {type}. Validation ensures data integrity.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Download Template */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-l-blue-500 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Need a template?
                </h4>
                <p className="text-sm text-gray-600">
                  Download a CSV template with the correct column headers to get started.
                </p>
              </div>
              <Button
                size="lg"
                variant="outline"
                onClick={downloadTemplate}
                className="ml-4"
              >
                <Download className="h-5 w-5 mr-2" />
                Download Template
              </Button>
            </div>
          </div>

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
              transition-all duration-200
              ${isDragActive 
                ? 'border-blue-500 bg-blue-50 scale-105' 
                : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/50'
              }
            `}
          >
            <input {...getInputProps()} />
            <Upload className={`h-16 w-16 mx-auto mb-4 ${
              isDragActive ? 'text-blue-600 animate-bounce' : 'text-gray-400'
            }`} />
            {isDragActive ? (
              <p className="text-lg font-semibold text-blue-600">Drop the CSV file here...</p>
            ) : (
              <div>
                <p className="text-lg font-semibold text-gray-700 mb-2">
                  Drag & drop a CSV file here
                </p>
                <p className="text-sm text-gray-500">
                  or click to browse your files
                </p>
              </div>
            )}
            {file && (
              <div className="mt-4 inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg border shadow-sm">
                <FileText className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">{file.name}</span>
                <span className="text-xs text-gray-500">
                  ({(file.size / 1024).toFixed(2)} KB)
                </span>
              </div>
            )}
          </div>

          {/* Validation Status */}
          {isValidating && (
            <Alert className="bg-blue-50 border-blue-200">
              <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />
              <AlertTitle>Validating...</AlertTitle>
              <AlertDescription>
                Checking CSV data against schema rules...
              </AlertDescription>
            </Alert>
          )}

          {/* Validation Success */}
          {!isValidating && parsedData.length > 0 && validationErrors.length === 0 && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-900">Validation Passed</AlertTitle>
              <AlertDescription className="text-green-800">
                Successfully validated {parsedData.length} {type}. Ready to sync.
              </AlertDescription>
            </Alert>
          )}

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <Alert variant="destructive" className="max-h-96 overflow-y-auto">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Validation Failed</AlertTitle>
              <AlertDescription>
                <p className="mb-2">Found {validationErrors.length} validation errors:</p>
                <ul className="space-y-1 text-sm">
                  {validationErrors.slice(0, 10).map((error, index) => (
                    <li key={index} className="font-mono">
                      Row {error.row}, Field "{error.field}": {error.message}
                    </li>
                  ))}
                  {validationErrors.length > 10 && (
                    <li className="text-gray-600 italic">
                      ...and {validationErrors.length - 10} more errors
                    </li>
                  )}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Sync Status */}
          {syncStatus === 'success' && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-900">Sync Successful</AlertTitle>
              <AlertDescription className="text-green-800">
                {syncMessage}
              </AlertDescription>
            </Alert>
          )}

          {syncStatus === 'error' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Sync Failed</AlertTitle>
              <AlertDescription>{syncMessage}</AlertDescription>
            </Alert>
          )}

          {/* Sync Button */}
          <div className="flex justify-end gap-4">
            <Button
              size="lg"
              onClick={handleSync}
              disabled={parsedData.length === 0 || validationErrors.length > 0 || isSyncing}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSyncing ? (
                <>
                  <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  Sync {parsedData.length} {type}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Data */}
      {parsedData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Preview ({parsedData.length} rows)</CardTitle>
            <CardDescription>First 5 rows of parsed data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50">
                    {Object.keys(parsedData[0] || {}).map((key) => (
                      <th key={key} className="px-4 py-2 text-left font-semibold">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsedData.slice(0, 5).map((row, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      {Object.values(row).map((value: any, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-2">
                          {Array.isArray(value) ? value.join(' | ') : String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
