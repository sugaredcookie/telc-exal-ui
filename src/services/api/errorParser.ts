import { AxiosError } from 'axios';

// A compact, typed helper set to extract a human-friendly error message
// from various API/axios error shapes.

type UnknownRecord = Record<string, unknown>;

export function parseErrorMessage(payload: unknown): string {
  const timestamp = new Date().toISOString();

  if (!payload && payload !== 0) return `An error occurred at ${timestamp}`;

  // If payload is already a string
  if (typeof payload === 'string') return `${payload} (Error time: ${timestamp})`;

  // If payload is an Error instance
  if (payload instanceof Error) return `${payload.message || 'An error occurred'} (Error time: ${timestamp})`;

  // If payload is an object (most API responses)
  if (typeof payload === 'object' && payload !== null) {
    const obj = payload as UnknownRecord;

    // Common container shapes: { errors: [...] } or { errors: { field: [...] } }
    if ('errors' in obj) {
      const errors = obj.errors as unknown;
      if (Array.isArray(errors) && errors.length > 0) {
        return `${errors.map(String).join(', ')} (Error time: ${timestamp})`;
      }

      if (typeof errors === 'object' && errors !== null) {
        const firstKey = Object.keys(errors)[0];
        const value = (errors as UnknownRecord)[firstKey];
        if (Array.isArray(value)) return `${value.map(String).join(', ')} (Error time: ${timestamp})`;
        if (typeof value === 'string') return `${value} (Error time: ${timestamp})`;
      }
    }

    // Common fields: title, message, error
    if ('title' in obj && typeof obj.title === 'string') return `${obj.title} (Error time: ${timestamp})`;
    if ('message' in obj && typeof obj.message === 'string') return `${obj.message} (Error time: ${timestamp})`;
    if ('error' in obj && typeof obj.error === 'string') return `${obj.error} (Error time: ${timestamp})`;

    // Some APIs wrap payload: { data: { ... } }
    if ('data' in obj) return parseErrorMessage((obj as UnknownRecord).data);

    // Fallback: try to stringify meaningful keys
    try {
      const text = JSON.stringify(obj);
      return text.length > 0 ? `${text} (Error time: ${timestamp})` : `An error occurred at ${timestamp}`;
    } catch (_e) {
      return `An error occurred at ${timestamp}`;
    }
  }

  // Fallback for unknown types
  return `${String(payload)} (Error time: ${timestamp})`;
}

export function getErrorMessageFromAxios(err: unknown): string {
  // axios error may have response.data or message
  const axiosErr = err as AxiosError | undefined;
  if (axiosErr && axiosErr.response) {
    return parseErrorMessage(axiosErr.response.data ?? axiosErr.response);
  }

  if (axiosErr && axiosErr.message) return axiosErr.message;

  return parseErrorMessage(err);
}

export function getErrorMessageFromAxiom(err: unknown) {
  if (err instanceof AxiosError) {
    // Check if response and message exist
    return err.response?.data?.message || err.message || "Something went wrong";
  }
  return "Something went wrong";
}

export default { parseErrorMessage, getErrorMessageFromAxios };
