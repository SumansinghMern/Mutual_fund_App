import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface MutualFundData {
  scheme_code: string;
  scheme_name: string;
  nav: number;
  date: string;
  fund_house: string;
  category: string;
  description?: string;
  minimum_investment: number;
  expense_ratio?: number;
  risk_rating?: string;
  returns_1y?: number;
  returns_3y?: number;
  returns_5y?: number;
}

@Injectable()
export class AppService {
  private fundsCache: MutualFundData[] = [];
  private lastCacheUpdate: Date | null = null;
  private readonly CACHE_DURATION = 1000 * 60 * 60; // 1 hour

  async loadMutualFundsData(): Promise<void> {
    try {
      console.log('Loading mutual funds data from AMFI...');
      const response = await axios.get('https://www.amfiindia.com/spages/NAVAll.txt', {
        timeout: 30000,
      });

      if (response.status === 200) {
        const lines = response.data.split('\n');
        this.fundsCache = [];
        let currentCategory = '';
        let currentFundHouse = '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || trimmedLine.startsWith('Scheme Code')) {
            continue;
          }

          // Check if it's a category line
          if (trimmedLine.startsWith('Open Ended Schemes')) {
            currentCategory = trimmedLine;
            continue;
          } else if (trimmedLine.endsWith('Mutual Fund') || trimmedLine.endsWith('Fund')) {
            currentFundHouse = trimmedLine;
            continue;
          }

          // Parse fund data
          if (trimmedLine.includes(';')) {
            const parts = trimmedLine.split(';');
            if (parts.length >= 5) {
              try {
                const schemeCode = parts[0]?.trim();
                const schemeName = parts[3]?.trim();
                const navValue = parseFloat(parts[4]?.trim());
                const date = parts[5]?.trim() || '';

                if (schemeCode && schemeName && navValue > 0) {
                  const fund: MutualFundData = {
                    scheme_code: schemeCode,
                    scheme_name: schemeName,
                    nav: navValue,
                    date: date,
                    fund_house: currentFundHouse,
                    category: currentCategory,
                    minimum_investment: 500,
                    expense_ratio: 1.5,
                    risk_rating: 'moderate',
                    returns_1y: 12.5,
                    returns_3y: 15.2,
                    returns_5y: 18.7,
                  };
                  this.fundsCache.push(fund);
                }
              } catch (error) {
                // Skip invalid lines
                continue;
              }
            }
          }
        }

        this.lastCacheUpdate = new Date();
        console.log(`Loaded ${this.fundsCache.length} mutual funds`);
      } else {
        console.log('Failed to fetch data from AMFI, using sample data');
        await this.loadSampleData();
      }
    } catch (error) {
      console.error('Error loading mutual funds data:', error);
      await this.loadSampleData();
    }
  }

  private async loadSampleData(): Promise<void> {
    const sampleFunds = [
      {
        scheme_code: '120503',
        scheme_name: 'SBI Blue Chip Fund - Direct Plan - Growth',
        nav: 78.45,
        date: '11-Aug-2025',
        fund_house: 'SBI Mutual Fund',
        category: 'Open Ended Schemes(Equity Scheme - Large Cap Fund)',
        minimum_investment: 1000,
        expense_ratio: 0.95,
        risk_rating: 'moderate',
        returns_1y: 15.2,
        returns_3y: 18.5,
        returns_5y: 14.8,
      },
      {
        scheme_code: '120505',
        scheme_name: 'HDFC Top 100 Fund - Direct Plan - Growth',
        nav: 892.31,
        date: '11-Aug-2025',
        fund_house: 'HDFC Mutual Fund',
        category: 'Open Ended Schemes(Equity Scheme - Large Cap Fund)',
        minimum_investment: 5000,
        expense_ratio: 1.05,
        risk_rating: 'moderate',
        returns_1y: 16.8,
        returns_3y: 19.2,
        returns_5y: 16.1,
      },
      {
        scheme_code: '120506',
        scheme_name: 'ICICI Prudential Value Discovery Fund - Direct Plan - Growth',
        nav: 156.78,
        date: '11-Aug-2025',
        fund_house: 'ICICI Prudential Mutual Fund',
        category: 'Open Ended Schemes(Equity Scheme - Mid Cap Fund)',
        minimum_investment: 5000,
        expense_ratio: 1.15,
        risk_rating: 'high',
        returns_1y: 22.3,
        returns_3y: 24.7,
        returns_5y: 18.9,
      },
    ];

    this.fundsCache = sampleFunds;
  }

  async getCachedFunds(): Promise<MutualFundData[]> {
    if (!this.lastCacheUpdate || Date.now() - this.lastCacheUpdate.getTime() > this.CACHE_DURATION) {
      await this.loadMutualFundsData();
    }
    return this.fundsCache;
  }

  getHealthStatus() {
    return {
      status: 'healthy',
      funds_count: this.fundsCache.length,
    };
  }
}