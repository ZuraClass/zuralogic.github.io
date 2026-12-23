// Fixed repository destination. Never derive this from visitor input or page parameters.
const approved='https://wa.me/6282177755114';
export function destination(value=approved) {
  if (value!==approved) throw new Error('Unexpected destination');
  const url=new URL(value);
  if (url.protocol!=='https:' || url.hostname!=='wa.me' || url.port || url.username ||
      url.password || url.search || url.hash || !/^\/[1-9]\d{6,14}$/.test(url.pathname)) {
    throw new Error('Invalid chat URL');
  }
  return url;
}
export function personalized(message) {
  const url=destination();
  url.searchParams.set('text',message);
  if (!message || url.searchParams.get('text')!==message || url.href.length>2000) return null;
  return url.href;
}
