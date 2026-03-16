import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Body,
  Post,
} from '@nestjs/common';
import { LostPetsService } from './lost-pets.service';
import { CreateLostPetDto } from './dto/create-lost-pet.dto';
import { LostPet } from './entities/lost-pet.entity';

@Controller('lost-pets')
export class LostPetsController {
  constructor(private readonly lostPetsService: LostPetsService) {}

  @Post()
  create(@Body() dto: CreateLostPetDto): Promise<LostPet> {
    return this.lostPetsService.create(dto);
  }

  @Get()
  findAll(): Promise<LostPet[]> {
    return this.lostPetsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<LostPet> {
    return this.lostPetsService.findOne(id);
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id', ParseIntPipe) id: number): Promise<LostPet> {
    return this.lostPetsService.deactivate(id);
  }
}

