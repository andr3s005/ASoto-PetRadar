import {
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

export class CreateFoundPetDto {
  @IsEnum(['perro', 'gato', 'ave', 'conejo', 'hamster', 'otro'])
  species: string;

  @IsOptional()
  @IsString()
  breed?: string;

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
  finder_name: string;

  @IsEmail()
  finder_email: string;

  @IsString()
  finder_phone: string;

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
  found_date: string;
}

