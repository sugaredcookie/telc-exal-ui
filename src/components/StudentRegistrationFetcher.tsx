import React, { useState, useEffect } from 'react';
import apiClient from '../services/api/axios';
import { API_ENDPOINTS } from '../store/apiEndpoints';
import toast from 'react-hot-toast';
import StudentRegistrationView from './StudentRegistrationView';
import { useAuthStore } from '../store/authStore';

interface StudentRegistrationFetcherProps {
  studentId: string;
  onDataFetched?: (data: any) => void;
  /**
   * Children can be a render function `(data) => ReactNode` or a single React element.
   * If unspecified, a simple JSON preview will be shown.
   */
  children?: React.ReactNode | ((data: any) => React.ReactNode);
  showToasts?: boolean;
}

const StudentRegistrationFetcher: React.FC<StudentRegistrationFetcherProps> = ({
  studentId,
  onDataFetched,
  children,
  showToasts = true,
}) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();


  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchData = async () => {
      const userId = localStorage.getItem("user");

      console.log("user ID  :", userId);

      if (!userId) {
        // setError('Student ID is required');
        console.log("user id not found :", userId);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await apiClient.get(`${API_ENDPOINTS.getRegistrationByStudentId}/${userId}`, { signal });

        const payload = response?.data;
        console.log("resposne payload : ", payload);
        console.log("resposne : ", response);

        if(response.status === 200)
        {
          const fetched = payload.data ?? payload;

        setData(fetched);
        onDataFetched?.(fetched);

        }

        
        // if (showToasts) toast.success('Registration data fetched successfully!');
      } catch (err: any) {
        // Ignore aborts
        const isCanceled = err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError';
        if (isCanceled) return;
        console.error('Error fetching registration data:', err);
        toast.success(err?.response?.data.message || 'Error fetching registration data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [studentId, onDataFetched, showToasts]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2">Loading registration data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  // Render children: support render-function, single React element, or fallback preview
  if (typeof children === 'function') {
    return <>{(children as (data: any) => React.ReactNode)(data)}</>;
  }

  if (React.isValidElement(children)) {
    return <>{React.cloneElement(children as React.ReactElement, { data } as any)}</>;
  }

  return (
    <div>
      {data ? <StudentRegistrationView data={data} /> : (
        <div className="p-4 bg-white border rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Student Registration Data</h3>
          <p className="text-sm text-black">No registration data available.</p>
        </div>
      )}
      {/* <div className="p-4 bg-white border rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">My Registered Exams</h3>
        <p className="text-sm text-gray-700">No registered Exam.</p>
      </div> */}
    </div>
  );
};

export default StudentRegistrationFetcher;
