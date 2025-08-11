import { IsNumber } from 'class-validator';

export class SIPCalculatorDto {
  @IsNumber()
  monthly_investment: number;

  @IsNumber()
  duration_years: number;

  @IsNumber()
  expected_return: number;
}