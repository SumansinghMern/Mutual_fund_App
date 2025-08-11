import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { InvestmentsService } from './investments.service';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { SIPCalculatorDto } from './dto/sip-calculator.dto';

@Controller()
export class InvestmentsController {
  constructor(private readonly investmentsService: InvestmentsService) {}

  @Post('invest')
  async makeInvestment(@Body() createInvestmentDto: CreateInvestmentDto) {
    return this.investmentsService.createInvestment(createInvestmentDto);
  }

  @Post('sip-calculator')
  async calculateSIP(@Body() sipCalculatorDto: SIPCalculatorDto) {
    return this.investmentsService.calculateSIP(sipCalculatorDto);
  }

  @Get('portfolio/:userId')
  async getUserPortfolio(@Param('userId') userId: string) {
    return this.investmentsService.getPortfolio(userId);
  }

  @Get('recommendations/:userId')
  async getFundRecommendations(@Param('userId') userId: string) {
    return this.investmentsService.getRecommendations(userId);
  }
}