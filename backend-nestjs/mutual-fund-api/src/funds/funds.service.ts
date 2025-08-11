import { Injectable, NotFoundException } from '@nestjs/common';
import { AppService, MutualFundData } from '../app.service';

interface GetFundsQuery {
  category?: string;
  fundHouse?: string;
  search?: string;
  limit: number;
  offset: number;
}

@Injectable()
export class FundsService {
  constructor(private readonly appService: AppService) {}

  async getFunds(query: GetFundsQuery): Promise<MutualFundData[]> {
    let funds = await this.appService.getCachedFunds();

    // Apply filters
    if (query.category) {
      funds = funds.filter(fund => 
        fund.category?.toLowerCase().includes(query.category!.toLowerCase())
      );
    }

    if (query.fundHouse) {
      funds = funds.filter(fund => 
        fund.fund_house?.toLowerCase().includes(query.fundHouse!.toLowerCase())
      );
    }

    if (query.search) {
      const searchTerm = query.search.toLowerCase();
      funds = funds.filter(fund => 
        fund.scheme_name.toLowerCase().includes(searchTerm) ||
        fund.fund_house.toLowerCase().includes(searchTerm)
      );
    }

    // Apply pagination
    return funds.slice(query.offset, query.offset + query.limit);
  }

  async getFundBySchemeCode(schemeCode: string): Promise<MutualFundData> {
    const funds = await this.appService.getCachedFunds();
    const fund = funds.find(f => f.scheme_code === schemeCode);
    
    if (!fund) {
      throw new NotFoundException('Fund not found');
    }
    
    return fund;
  }

  async getCategories() {
    const funds = await this.appService.getCachedFunds();
    const categories = [...new Set(funds.map(fund => fund.category).filter(Boolean))];
    return { categories };
  }

  async getFundHouses() {
    const funds = await this.appService.getCachedFunds();
    const fundHouses = [...new Set(funds.map(fund => fund.fund_house).filter(Boolean))];
    return { fund_houses: fundHouses };
  }
}