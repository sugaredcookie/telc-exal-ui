import { useCallback, useEffect, useState } from 'react';
import apiClient from './axios';

type ApiResponse<T> = {
  data: T[] | null;
  error: string | null;
  isLoading: boolean;
  fetchData: () => Promise<void>;
};

export const useMultipleApi = <T>(endpoints: string[]): ApiResponse<T> => {
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
    if (data) return; // ✅ Prevent multiple API calls if data already exists
    setIsLoading(true);
    setError(null);
    try {
      const requests = endpoints.map((endpoint) => apiClient.get<T>(endpoint));
      const responses = await Promise.all(requests);
      const result = responses.map((res) => res.data);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [endpoints, data]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, error, isLoading, fetchData };
};
