import { Controller, Get, Param, Query } from '@nestjs/common';
import { FundsService } from './funds.service';

@Controller('funds')
export class FundsController {
  constructor(private readonly fundsService: FundsService) {}

  @Get()
  async getFunds(
    @Query('category') category?: string,
    @Query('fund_house') fundHouse?: string,
    @Query('search') search?: string,
    @Query('limit') limit: string = '50',
    @Query('offset') offset: string = '0',
  ) {
    return this.fundsService.getFunds({
      category,
      fundHouse,
      search,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  }

  @Get('categories')
  async getCategories() {
    return this.fundsService.getCategories();
  }

  @Get('fund-houses')
  async getFundHouses() {
    return this.fundsService.getFundHouses();
  }

  @Get(':schemeCode')
  async getFundDetails(@Param('schemeCode') schemeCode: string) {
    return this.fundsService.getFundBySchemeCode(schemeCode);
  }
}