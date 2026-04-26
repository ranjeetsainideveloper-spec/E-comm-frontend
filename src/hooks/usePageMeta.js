import { useEffect } from 'react';

const DEFAULT_TITLE = 'ShopVa | Fashion, Beauty and Electronics Marketplace';
const DEFAULT_DESCRIPTION = 'ShopVa is an ecommerce marketplace for fashion, beauty and electronics with featured deals, secure checkout and fast delivery.';
const DEFAULT_IMAGE = '/shopva_logo.jpg';
const DEFAULT_URL = 'https://shopva.in/';

export default function usePageMeta({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  url = DEFAULT_URL,
  robots = 'index, follow'
}) {
  useEffect(() => {
    document.title = title;

    const ensureMeta = (selector, attr, value) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, value);
        document.head.appendChild(element);
      }
      return element;
    };

    const ensureLink = (selector, relValue) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', relValue);
        document.head.appendChild(element);
      }
      return element;
    };

    ensureMeta('meta[name="description"]', 'name', 'description').setAttribute('content', description);
    ensureMeta('meta[name="robots"]', 'name', 'robots').setAttribute('content', robots);
    ensureMeta('meta[property="og:title"]', 'property', 'og:title').setAttribute('content', title);
    ensureMeta('meta[property="og:description"]', 'property', 'og:description').setAttribute('content', description);
    ensureMeta('meta[property="og:image"]', 'property', 'og:image').setAttribute('content', image);
    ensureMeta('meta[property="og:url"]', 'property', 'og:url').setAttribute('content', url);
    ensureMeta('meta[property="twitter:title"]', 'property', 'twitter:title').setAttribute('content', title);
    ensureMeta('meta[property="twitter:description"]', 'property', 'twitter:description').setAttribute('content', description);
    ensureMeta('meta[property="twitter:image"]', 'property', 'twitter:image').setAttribute('content', image);
    ensureLink('link[rel="canonical"]', 'canonical').setAttribute('href', url);
  }, [description, image, robots, title, url]);
}
