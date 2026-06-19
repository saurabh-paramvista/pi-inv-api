import { PartialType } from '@nestjs/mapped-types';
import { CreateProjectMediaDto } from './create-project-media.dto';

export class UpdateProjectMediaDto extends PartialType(CreateProjectMediaDto) {}
