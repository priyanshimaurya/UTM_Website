export function getYouTubeId(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    }
    if (parsed.searchParams.has('v')) {
      return parsed.searchParams.get('v') || '';
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] || '';
  } catch {
    return '';
  }
}

export function getYouTubeEmbedUrl(url) {
  const id = getYouTubeId(url);
  return id
    ? `https://www.youtube.com/embed/${id}?rel=0&playsinline=1&modestbranding=1`
    : '';
}
