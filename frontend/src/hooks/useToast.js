import { useCallback } from "react";
import { useApp } from "../context/AppContext";

export default function useToast() {
  const { showToast } = useApp();

  const success = useCallback(
    (message) => {
      showToast(message, "success");
    },
    [showToast]
  );

  const error = useCallback(
    (message) => {
      showToast(message, "error");
    },
    [showToast]
  );

  const info = useCallback(
    (message) => {
      showToast(message, "success");
    },
    [showToast]
  );

  return {
    success,
    error,
    info,
    toast: showToast,
  };
}