import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InvestmentDocument = Investment & Document;

@Schema()
export class Investment {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true })
  user_id: string;

  @Prop({ required: true })
  scheme_code: string;

  @Prop({ required: true })
  scheme_name: string;

  @Prop({ required: true })
  investment_type: string; // 'lumpsum' or 'sip'

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  nav: number;

  @Prop({ required: true })
  units: number;

  @Prop({ default: 'completed' })
  status: string;

  @Prop({ required: true })
  payment_method: string;

  @Prop({ default: Date.now })
  transaction_date: Date;

  @Prop()
  sip_frequency?: string; // 'monthly', 'quarterly'

  @Prop()
  sip_duration?: number; // months
}

export const InvestmentSchema = SchemaFactory.createForClass(Investment);