import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Investment, InvestmentDocument } from './schemas/investment.schema';
import { CreateInvestmentDto } from './dto/create-investment.dto';
import { SIPCalculatorDto } from './dto/sip-calculator.dto';
import { AppService } from '../app.service';

@Injectable()
export class InvestmentsService {
  constructor(
    @InjectModel(Investment.name) private investmentModel: Model<InvestmentDocument>,
    private readonly appService: AppService,
  ) {}

  async createInvestment(createInvestmentDto: CreateInvestmentDto) {
    const funds = await this.appService.getCachedFunds();
    const fund = funds.find(f => f.scheme_code === createInvestmentDto.scheme_code);

    if (!fund) {
      throw new NotFoundException('Fund not found');
    }

    const units = createInvestmentDto.amount / fund.nav;

    const investment = new this.investmentModel({
      id: uuidv4(),
      user_id: createInvestmentDto.user_id,
      scheme_code: fund.scheme_code,
      scheme_name: fund.scheme_name,
      investment_type: createInvestmentDto.investment_type,
      amount: createInvestmentDto.amount,
      nav: fund.nav,
      units,
      status: 'completed',
      payment_method: createInvestmentDto.payment_method || 'UPI',
      transaction_date: new Date(),
      sip_frequency: createInvestmentDto.sip_frequency,
      sip_duration: createInvestmentDto.sip_duration,
    });

    await investment.save();

    return {
      message: 'Investment successful',
      investment_id: investment.id,
      units_allotted: Math.round(units * 10000) / 10000,
      nav: fund.nav,
    };
  }

  async calculateSIP(sipCalculatorDto: SIPCalculatorDto) {
    const { monthly_investment, duration_years, expected_return } = sipCalculatorDto;
    const durationMonths = duration_years * 12;
    const monthlyReturn = expected_return / 100 / 12;

    // Calculate future value using SIP formula
    const futureValue = monthly_investment * 
      (((1 + monthlyReturn) ** durationMonths - 1) / monthlyReturn) * 
      (1 + monthlyReturn);
    
    const totalInvested = monthly_investment * durationMonths;
    const totalReturns = futureValue - totalInvested;

    return {
      monthly_investment,
      duration_years,
      expected_return,
      total_invested: Math.round(totalInvested * 100) / 100,
      future_value: Math.round(futureValue * 100) / 100,
      total_returns: Math.round(totalReturns * 100) / 100,
      return_percentage: Math.round((totalReturns / totalInvested) * 100 * 100) / 100,
    };
  }

  async getPortfolio(userId: string) {
    const investments = await this.investmentModel.find({ user_id: userId }).exec();

    if (!investments.length) {
      return {
        user_id: userId,
        total_invested: 0,
        current_value: 0,
        total_returns: 0,
        return_percentage: 0,
        investments: [],
      };
    }

    // Calculate portfolio metrics
    const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
    
    // Mock current value calculation (in real app, use current NAV)
    const currentValue = totalInvested * 1.12; // Assuming 12% return
    const totalReturns = currentValue - totalInvested;
    const returnPercentage = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;

    return {
      user_id: userId,
      total_invested: Math.round(totalInvested * 100) / 100,
      current_value: Math.round(currentValue * 100) / 100,
      total_returns: Math.round(totalReturns * 100) / 100,
      return_percentage: Math.round(returnPercentage * 100) / 100,
      investments,
    };
  }

  async getRecommendations(userId: string) {
    // Simple recommendation logic based on returns
    const funds = await this.appService.getCachedFunds();
    const topPerformers = funds
      .sort((a, b) => (b.returns_1y || 0) - (a.returns_1y || 0))
      .slice(0, 10);

    return {
      message: 'Top performing funds recommended for you',
      recommendations: topPerformers,
    };
  }
}