import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateInvestmentDto {
  @IsString()
  user_id: string;

  @IsString()
  scheme_code: string;

  @IsString()
  investment_type: string;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  payment_method?: string;

  @IsOptional()
  @IsString()
  sip_frequency?: string;

  @IsOptional()
  @IsNumber()
  sip_duration?: number;
}