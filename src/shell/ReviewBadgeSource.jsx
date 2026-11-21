import { useEffect } from 'react';
import { useReviewBadge } from '../store/useReviewBadge.js';

/** Headless: computes the review badge count and reports it. Lazy-loaded so the review seed stays off the first-load path. */
export default function ReviewBadgeSource({ onCount }) {
  const n = useReviewBadge();
  useEffect(() => { onCount(n); }, [n, onCount]);
  return null;
}
