import React, { useState, useEffect } from 'react';
import { getDiditResponses } from '../services/api';
import Card from '../components/ui/Card';

interface DiditResponse {
  id: number;
  user_token: string;
  response_text: string;
  rating?: number;
  created_at: string;
}

const DiditResponses: React.FC = () => {
  const [responses, setResponses] = useState<DiditResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResponses = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Get user token from localStorage
        const userToken = localStorage.getItem('circleUserToken');
        if (!userToken) {
          setError('User token not found. Please login first.');
          setIsLoading(false);
          return;
        }

        const data = await getDiditResponses(userToken);
        setResponses(data);
      } catch (err: any) {
        console.error('Error fetching DiDiT responses:', err);
        setError(err.message || 'Failed to load DiDiT responses');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResponses();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatJson = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return jsonString;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        DiDiT API Responses
      </h1>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      ) : error ? (
        <Card>
          <div className="text-center py-8">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        </Card>
      ) : responses.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold mb-4">No DiDiT Responses Found</h2>
            <p className="text-gray-600 dark:text-gray-300">
              You haven't completed any DiDiT verification sessions yet.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {responses.map((response) => (
            <Card key={response.id}>
              <div className="mb-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold">Response #{response.id}</h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(response.created_at)}
                  </span>
                </div>
                {response.rating && (
                  <div className="mb-2">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Rating: </span>
                    <span className="font-medium">{response.rating}/5</span>
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-md font-medium mb-2">API Response Data:</h4>
                <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md overflow-x-auto text-sm">
                  <code>{formatJson(response.response_text)}</code>
                </pre>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DiditResponses;
