import { useCallback, useState } from 'react';
import apiClient from './axios';

export const useApiUpdate = <T>() => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(
    async ({
      endpoint,
      data,
      method = 'post',
    }: {
      endpoint: string;
      data?: object;
      method?: 'post' | 'put' | 'delete'|'get'|'patch';
    }) => {
      setIsLoading(true);
      setError(null);
      try {
        let response;
        if (method === 'delete') {
          response = await apiClient.delete<T>(endpoint, { data });
        } else {
          response = await apiClient[method]<T>(endpoint, data);
        }
        return response.data;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { update, isLoading, error };
};




// import { useCallback, useState } from 'react';
// import apiClient from './axios';
// import CryptoJS from 'crypto-js';

// const SECRET_KEY = '!nitin9168@yash9226%samadhan7756';
// const IV = '1234567890123456'; // must match backend IV

// // 🔐 Encrypt Function
// const encryptData = (data: any) => {
//   const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
//   const iv = CryptoJS.enc.Utf8.parse(IV);
//   const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
//     iv,
//     mode: CryptoJS.mode.CBC,
//     padding: CryptoJS.pad.Pkcs7,
//   });
//   return encrypted.toString();
// };

// // 🔓 Decrypt Function
// const decryptData = (encryptedText: string) => {
//   const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
//   const iv = CryptoJS.enc.Utf8.parse(IV);
//   const decrypted = CryptoJS.AES.decrypt(encryptedText, key, {
//     iv,
//     mode: CryptoJS.mode.CBC,
//     padding: CryptoJS.pad.Pkcs7,
//   });
//   const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
//   return JSON.parse(decryptedText);
// };

// export const useApiUpdate = <T>() => {
//   const [isLoading, setIsLoading] = useState<boolean>(false);
//   const [error, setError] = useState<string | null>(null);

//   const update = useCallback(
//     async ({
//       endpoint,
//       data,
//       method = 'post',
//     }: {
//       endpoint: string;
//       data?: object;
//       method?: 'post' | 'put' | 'delete' | 'get' | 'patch';
//     }) => {
//       setIsLoading(true);
//       setError(null);
//       try {
//         let response;
//         const encryptedData = data ? encryptData(data) : undefined;

//         if (method === 'delete') {
//           response = await apiClient.delete<T>(endpoint, {
//             data: { encryptedData },
//           });
//         } else {
//           response = await apiClient[method]<T>(endpoint, { encryptedData });
//         }

//         const decrypted = decryptData(response.data as string);
//         return decrypted as T;
//       } catch (err) {
//         setError(err instanceof Error ? err.message : 'An error occurred');
//         throw err;
//       } finally {
//         setIsLoading(false);
//       }
//     },
//     []
//   );

//   return { update, isLoading, error };
// };

