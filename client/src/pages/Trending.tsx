import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function Trending() {
  const [, setSearchParams] = useSearchParams();
  useEffect(() => { setSearchParams({ feed: 'trending' }); }, []);
  // Trending is handled by Home page with feed=trending
  // This component redirects
  return null;
}
