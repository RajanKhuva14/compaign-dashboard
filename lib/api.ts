import {
  CampaignsResponse,
  CampaignResponse,
  GlobalInsightsResponse,
  CampaignInsightsResponse,
  ApiError,
} from '@/types/api';

const BASE_URL = 'https://mixo-fe-backend-task.vercel.app';

class ApiService {
  private async fetchWithRetry(
    url: string,
    options: RequestInit = {},
    retries = 3
  ): Promise<Response> {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          accept: 'application/json',
          ...options.headers,
        },
      });

      // Handle rate limiting
      if (response.status === 429) {
        const data = await response.json();
        const retryAfter = data.retry_after || 60;
        
        if (retries > 0) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          return this.fetchWithRetry(url, options, retries - 1);
        }
      }

      return response;
    } catch (error) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return this.fetchWithRetry(url, options, retries - 1);
      }
      throw error;
    }
  }

  async getCampaigns(): Promise<CampaignsResponse> {
    const response = await this.fetchWithRetry(`${BASE_URL}/campaigns`);
    
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(error.message || 'Failed to fetch campaigns');
    }
    
    return response.json();
  }

  async getCampaign(campaignId: string): Promise<CampaignResponse> {
    const response = await this.fetchWithRetry(`${BASE_URL}/campaigns/${campaignId}`);
    
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(error.message || 'Failed to fetch campaign');
    }
    
    return response.json();
  }

  async getGlobalInsights(): Promise<GlobalInsightsResponse> {
    const response = await this.fetchWithRetry(`${BASE_URL}/campaigns/insights`);
    
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(error.message || 'Failed to fetch insights');
    }
    
    return response.json();
  }

  async getCampaignInsights(campaignId: string): Promise<CampaignInsightsResponse> {
    const response = await this.fetchWithRetry(`${BASE_URL}/campaigns/${campaignId}/insights`);
    
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(error.message || 'Failed to fetch campaign insights');
    }
    
    return response.json();
  }

  // SSE Stream handler
  createStreamConnection(
    campaignId: string,
    onMessage: (data: any) => void,
    onError?: (error: Error) => void
  ): () => void {
    const eventSource = new EventSource(
      `${BASE_URL}/campaigns/${campaignId}/insights/stream`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        console.error('Failed to parse SSE data:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
      if (onError) {
        onError(new Error('Stream connection failed'));
      }
      eventSource.close();
    };

    // Return cleanup function
    return () => {
      eventSource.close();
    };
  }
}

export const apiService = new ApiService();
