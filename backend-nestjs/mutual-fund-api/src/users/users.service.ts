import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto) {
    const user = new this.userModel({
      id: uuidv4(),
      ...createUserDto,
      risk_profile: createUserDto.risk_profile || 'moderate',
      kyc_status: 'pending',
      created_at: new Date(),
    });

    await user.save();
    
    return {
      message: 'User created successfully',
      user_id: user.id,
    };
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findOne({ id }).exec();
  }
}