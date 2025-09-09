'use client'

import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api-client'

export default function ApiTestPage() {
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const testApi = async () => {
      try {
        console.log('Testing API connection...')
        console.log('Environment API URL:', process.env.NEXT_PUBLIC_API_URL)
        
        const response = await apiClient.healthCheck()
        setResult(response)
        console.log('API Test Result:', response)
      } catch (err) {
        console.error('API Test Error:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
      }
    }

    testApi()
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">API Connection Test</h1>
      
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Environment Variables:</h2>
        <p>NEXT_PUBLIC_API_URL: {process.env.NEXT_PUBLIC_API_URL || 'undefined'}</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          <strong>Success:</strong> <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
