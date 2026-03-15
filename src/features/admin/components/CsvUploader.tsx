'use client';

import { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { ProductCsvSchema, CategoryCsvSchema, type ProductCsvRow, type CategoryCsvRow } from '@/src/types/product.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Upload, FileText, RefreshCw } from 'lucide-react';

interface CsvUploadResult {
  success: boolean;
  validRows: any[];
  errors: Array<{ row: number; errors: string[] }>;
  totalRows: number;
}

interface CsvUploaderProps {
  type: 'products' | 'categories';
  onUploadComplete?: (result: CsvUploadResult) => void;
}

export default function CsvUploader({ type, onUploadComplete }: CsvUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<CsvUploadResult | null>(null);

  const validateCsvData = useCallback((data: any[]): CsvUploadResult => {
    const schema = type === 'products' ? ProductCsvSchema : CategoryCsvSchema;
    const validRows: any[] = [];
    const errors: Array<{ row: number; errors: string[] }> = [];

    data.forEach((row, index) => {
      try {
        const validated = schema.parse(row);
        validRows.push(validated);
      } catch (error: any) {
        const rowErrors = error.errors?.map((e: any) => `${e.path.join('.')}: ${e.message}`) || ['Unknown error'];
        errors.push({
          row: index + 2, // +2 because: 1-indexed and header row
          errors: rowErrors,
        });
      }
    });

    return {
      success: errors.length === 0,
      validRows,
      errors,
      totalRows: data.length,
    };
  }, [type]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setResult(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const validationResult = validateCsvData(results.data);
        setResult(validationResult);

        if (validationResult.success && validationResult.validRows.length > 0) {
          try {
            // Send validated data to API
            const response = await fetch(`/api/admin/${type}/import`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ data: validationResult.validRows }),
            });

            if (!response.ok) {
              throw new Error('Failed to import data');
            }

            const importResult = await response.json();
            
            if (onUploadComplete) {
              onUploadComplete({
                ...validationResult,
                ...importResult,
              });
            }
          } catch (error) {
            console.error('Import error:', error);
            setResult({
              ...validationResult,
              success: false,
              errors: [{ row: 0, errors: ['Failed to save data to server'] }],
            });
          }
        }

        setUploading(false);
      },
      error: (error) => {
        console.error('CSV parsing error:', error);
        setResult({
          success: false,
          validRows: [],
          errors: [{ row: 0, errors: [error.message] }],
          totalRows: 0,
        });
        setUploading(false);
      },
    });
  };

  const downloadTemplate = () => {
    const templates = {
      products: `id,name,slug,category,subcategory,price,originalPrice,description,features,images,thumbnail,modelPath,inStock,stockQuantity,tags
prod-001,Sample Product,sample-product,electronics,phones,999.99,1299.99,A great product description,Feature 1|Feature 2|Feature 3,/images/prod-001-1.jpg|/images/prod-001-2.jpg,/images/prod-001-thumb.jpg,/models/prod-001.glb,true,50,new|featured|bestseller`,
      categories: `id,name,slug,description,icon,parentId,order,visible
cat-001,Electronics,electronics,Electronic devices and accessories,Zap,null,1,true
cat-002,Phones,phones,Smartphones and mobile devices,Smartphone,cat-001,1,true`,
    };

    const blob = new Blob([templates[type]], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-template.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card className="shadow-sm border hover:shadow-md transition-shadow">
      <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Upload className="h-5 w-5 text-blue-600" />
          Upload {type === 'products' ? 'Products' : 'Categories'} CSV
        </CardTitle>
        <CardDescription className="text-base">
          Import {type} data from a CSV file. Data will be validated using Zod schemas.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* Template Download */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-blue-600" />
            <div>
              <span className="text-sm font-semibold text-gray-900">Need a template?</span>
              <p className="text-xs text-gray-600">Download the CSV template with all required columns</p>
            </div>
          </div>
          <Button variant="default" size="sm" onClick={downloadTemplate} className="bg-blue-600 hover:bg-blue-700">
            <FileText className="h-4 w-4 mr-2" />
            Download Template
          </Button>
        </div>

        {/* File Upload */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-900">Select CSV File</label>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-600
              file:mr-4 file:py-3 file:px-6
              file:rounded-lg file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100
              cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-4
              hover:border-blue-400 transition-colors"
          />
        </div>

        {/* Upload Button */}
        <Button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="w-full h-12 text-base font-semibold bg-green-600 hover:bg-green-700"
          size="lg"
        >
          {uploading ? (
            <>
              <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
              Validating & Uploading...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-5 w-5" />
              Upload & Validate
            </>
          )}
        </Button>

        {/* Results */}
        {result && (
          <div className="space-y-4 mt-6">
            <Alert variant={result.success ? 'default' : 'destructive'}>
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 mt-0.5" />
                )}
                <div className="flex-1">
                  <AlertTitle>
                    {result.success ? 'Validation Successful!' : 'Validation Failed'}
                  </AlertTitle>
                  <AlertDescription>
                    {result.success ? (
                      <p>
                        Successfully validated and imported {result.validRows.length} {type}.
                      </p>
                    ) : (
                      <p>
                        {result.errors.length} error(s) found in {result.totalRows} rows.
                      </p>
                    )}
                  </AlertDescription>
                </div>
              </div>
            </Alert>

            {/* Error Details */}
            {result.errors.length > 0 && (
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <h4 className="font-semibold text-red-900 mb-2">Errors:</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {result.errors.map((error, idx) => (
                    <div key={idx} className="text-sm">
                      <p className="font-medium text-red-800">Row {error.row}:</p>
                      <ul className="list-disc list-inside text-red-700 ml-2">
                        {error.errors.map((msg, msgIdx) => (
                          <li key={msgIdx}>{msg}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
