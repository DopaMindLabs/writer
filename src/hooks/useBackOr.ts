import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';

/** React Router numbers its history entries; anything past the first has one to return to. */
const canGoBack = (): boolean => {
  const state = window.history.state as { idx?: number } | null;
  return (state?.idx ?? 0) > 0;
};

/**
 * Click handler for a "back" link: returns to where the person came from, and
 * lets the link's own address stand when this page was opened directly.
 */
export const useBackOr = (): ((e: MouseEvent) => void) => {
  const navigate = useNavigate();
  return (e) => {
    if (!canGoBack()) return;
    e.preventDefault();
    void navigate(-1);
  };
};
