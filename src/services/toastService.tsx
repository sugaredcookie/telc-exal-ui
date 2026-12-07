// src/services/toastService.ts
import {
  toast as originalToast,
  ToastContainer as OriginalToastContainer,
} from "react-toastify";
import type { ToastOptions } from "react-toastify";
import { useErrorStore } from "../store/errorStore";

// ✅ wrapper main function
function toast(message: string, options?: ToastOptions) {
  const { error } = useErrorStore.getState();
  if (!error) {
    return originalToast(message, options);
  }
  return null;
}

// ✅ copy all methods (success, error, info, warn, etc.)
toast.success = (msg: string, options?: ToastOptions) => {
  const { error } = useErrorStore.getState();
  if (!error) {
    return originalToast.success(msg, options);
  }
  return null;
};

toast.error = (msg: string, options?: ToastOptions) => {
  const { error } = useErrorStore.getState();
  if (!error) {
    return originalToast.error(msg, options);
  }
  return null;
};

toast.info = (msg: string, options?: ToastOptions) => {
  const { error } = useErrorStore.getState();
  if (!error) {
    return originalToast.info(msg, options);
  }
  return null;
};

toast.warn = (msg: string, options?: ToastOptions) => {
  const { error } = useErrorStore.getState();
  if (!error) {
    return originalToast.warn(msg, options);
  }
  return null;
};

// ✅ re-export ToastContainer
export const ToastContainer = OriginalToastContainer;

// ✅ export our wrapped toast
export { toast };
