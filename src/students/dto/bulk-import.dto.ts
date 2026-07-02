import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class BulkImportDto {
  @ApiProperty({ 
    example: "RollNumber,Company,Role\nNITPY24CSE01,Google,SRE\nNITPY24CSE02,Intel,Silicon Engineer",
    description: 'Raw CSV text content read directly from the coordinator file upload'
  })
  @IsNotEmpty()
  @IsString()
  csvText: string;
}