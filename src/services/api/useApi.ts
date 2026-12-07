import { useCallback } from 'react';
import { useState } from 'react';
import apiClient from './axios';

type ApiResponse<T> = {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  fetchData: (params?: object) => Promise<T>;
  fetchById: (id: number | string) => Promise<T>;
};

export const useApi = <T>(endpoint: string): ApiResponse<T> => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchData = useCallback(
    async (params?: object) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.get<T>(endpoint, { params });
        setData(response.data);
        return response.data;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [endpoint]
  );

  const fetchById = useCallback(
    async (id: number | string) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.get<T>(`${endpoint}/${id}`);
        setData(response.data);
        return response.data;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [endpoint]
  );

  return { data, error, isLoading, fetchData, fetchById };
};
