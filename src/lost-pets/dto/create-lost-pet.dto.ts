import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
} from 'class-validator';

export class CreateLostPetDto {
  @IsString()
  name: string;

  @IsEnum(['perro', 'gato', 'ave', 'conejo', 'hamster', 'otro'])
  species: string;

  @IsString()
  breed: string;

  @IsString()
  color: string;

  @IsEnum(['pequeño', 'mediano', 'grande'])
  size: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsUrl()
  photo_url?: string;

  @IsString()
  owner_name: string;

  @IsEmail()
  owner_email: string;

  @IsString()
  owner_phone: string;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @IsString()
  address: string;

  @IsDateString()
  lost_date: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

