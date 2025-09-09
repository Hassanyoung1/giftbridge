/**
 * Exchange Rate Service
 * Provides real-time currency conversion using free APIs
 */
export class ExchangeRateService {
  constructor() {
    this.cache = new Map();
    this.cacheTTL = 60 * 60 * 1000; // 1 hour cache
    this.fallbackRates = {
      'USD_NGN': 1650, // Fallback rate if API fails
      'EUR_NGN': 1800,
      'GBP_NGN': 2100
    };
  }

  async getExchangeRate(fromCurrency, toCurrency) {
    const cacheKey = `${fromCurrency}_${toCurrency}`;
    
    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < this.cacheTTL)) {
      return cached.rate;
    }

    try {
      // Using exchangerate-api.com (free tier: 1500 requests/month)
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
      const data = await response.json();
      
      if (data.rates && data.rates[toCurrency]) {
        const rate = data.rates[toCurrency];
        
        // Cache the result
        this.cache.set(cacheKey, {
          rate,
          timestamp: Date.now()
        });
        
        console.log(`Exchange rate ${fromCurrency} -> ${toCurrency}: ${rate}`);
        return rate;
      }
      
      throw new Error('Rate not found in response');
    } catch (error) {
      console.warn(`Exchange rate API failed for ${cacheKey}:`, error.message);
      
      // Return fallback rate
      const fallbackRate = this.fallbackRates[cacheKey];
      if (fallbackRate) {
        console.log(`Using fallback rate for ${cacheKey}: ${fallbackRate}`);
        return fallbackRate;
      }
      
      // Default fallback
      return toCurrency === 'NGN' ? 1650 : 0.0006; // USD-NGN or reverse
    }
  }

  async convertToNaira(amountUSD) {
    const rate = await this.getExchangeRate('USD', 'NGN');
    return Math.round(amountUSD * rate);
  }

  async convertToUSD(amountNGN) {
    const rate = await this.getExchangeRate('NGN', 'USD');
    return Math.round(amountNGN * rate * 100) / 100; // Round to 2 decimal places
  }

  clearCache() {
    this.cache.clear();
  }
}
