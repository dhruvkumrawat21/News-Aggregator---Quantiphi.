import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

export async function fetchCategories() {
  const { data } = await apiClient.get('/news/categories');
  return data.categories || [];
}

export async function fetchNews({ category = 'All', page = 1, limit = 8, search = '' } = {}) {
  const params = { category, page, limit };
  if (search && search.trim()) {
    params.search = search.trim();
  }
  const { data } = await apiClient.get('/news', { params });
  return data;
}

export async function searchNewsArticles({ query, category = 'All', page = 1, limit = 12 }) {
  const { data } = await apiClient.get('/news/search', {
    params: { q: query, category, page, limit },
  });
  return data;
}

export async function summarizeArticleApi(article) {
  const id = encodeURIComponent(article.id || article.articleId);
  const { data } = await apiClient.post(`/news/${id}/summarize`, {
    title: article.title,
    description: article.description,
    content: article.content,
  });
  return data;
}

export async function fetchBookmarksApi() {
  const { data } = await apiClient.get('/bookmarks');
  return data;
}

export async function addBookmarkApi(article) {
  const { data } = await apiClient.post('/bookmarks', article);
  return data;
}

export async function removeBookmarkApi(articleId) {
  const id = encodeURIComponent(articleId);
  const { data } = await apiClient.delete(`/bookmarks/${id}`);
  return data;
}

export async function fetchHistoryApi() {
  const { data } = await apiClient.get('/history');
  return data;
}

export async function addHistoryApi(article) {
  const { data } = await apiClient.post('/history', article);
  return data;
}

export async function fetchRecommendationsApi(limit = 4) {
  const { data } = await apiClient.get('/recommendations', { params: { limit } });
  return data;
}

export async function sendChatMessageApi(message) {
  const { data } = await apiClient.post('/chat', { message });
  return data;
}

export default apiClient;
