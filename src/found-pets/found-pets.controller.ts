import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { FoundPetsService } from './found-pets.service';
import { CreateFoundPetDto } from './dto/create-found-pet.dto';
import { FoundPet } from './entities/found-pet.entity';

@Controller('found-pets')
export class FoundPetsController {
  constructor(private readonly foundPetsService: FoundPetsService) {}

  @Post()
  create(@Body() dto: CreateFoundPetDto): Promise<FoundPet> {
    return this.foundPetsService.create(dto);
  }

  @Get()
  findAll(): Promise<FoundPet[]> {
    return this.foundPetsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<FoundPet> {
    return this.foundPetsService.findOne(id);
  }
}

